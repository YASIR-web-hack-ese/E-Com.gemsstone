from decimal import Decimal, InvalidOperation
import logging
import uuid

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_control
from rest_framework import generics, serializers, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.contrib.postgres.search import SearchQuery, SearchRank

from models import (
    Cart,
    CartItem,
    Category,
    Contact,
    GemstoneType,
    Material,
    Order,
    OrderItem,
    Product,
    Review,
    WishlistItem,
)
from .throttles import AuthRateThrottle, SubmitRateThrottle
from .serializers import (
    CartSerializer,
    CategorySerializer,
    ContactSerializer,
    GemstoneTypeSerializer,
    MaterialSerializer,
    OrderSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    RegisterSerializer,
    ReviewSerializer,
    WishlistItemSerializer,
)


logger = logging.getLogger("api")

MAX_LINE_QUANTITY = 25

# Public catalog data changes rarely: let browsers/Vercel's edge cache it briefly.
catalog_cache = method_decorator(
    cache_control(public=True, max_age=60, s_maxage=300, stale_while_revalidate=600),
    name="dispatch",
)


def parse_int(value, field: str, default: int = 1, minimum: int = 1, maximum: int = MAX_LINE_QUANTITY) -> int:
    """Strictly parse an integer from request input; raise a 400 instead of a 500."""
    if value in (None, ""):
        return default
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise ValidationError({field: "A valid integer is required."})
    return max(minimum, min(number, maximum))


def parse_decimal(value, field: str) -> Decimal:
    try:
        number = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValidationError({field: "A valid number is required."})
    if not number.is_finite() or number < 0:
        raise ValidationError({field: "A non-negative number is required."})
    return number


class OrderInputSerializer(serializers.Serializer):
    """Validates checkout contact/shipping details. Prices are NEVER taken from the client."""

    full_name = serializers.CharField(max_length=200)
    email = serializers.EmailField(max_length=254)
    phone = serializers.CharField(max_length=40)
    shipping_address = serializers.CharField(max_length=500)
    city = serializers.CharField(max_length=120)
    postal_code = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100, required=False, default="India")
    payment_method = serializers.ChoiceField(choices=["card", "upi", "cod"], required=False, default="card")


def get_category_counts() -> dict[int, int]:
    """Single GROUP BY query used by serializers to avoid per-product COUNT(*) queries."""
    return dict(Category.objects.annotate(c=Count("products")).values_list("id", "c"))


def resolve_session_key(request) -> str:
    key = request.headers.get("X-Session-Key") or request.query_params.get("session_key")
    if key:
        return key[:120]
    if not request.session.session_key:
        request.session.create()
    return request.session.session_key or str(uuid.uuid4())


def filter_by_search(qs, term: str):
    """Full-text search over the GIN-indexed search_vector, with substring fallback."""
    query = SearchQuery(term, config="english", search_type="websearch")
    return qs.filter(
        Q(search_vector=query)
        | Q(name__icontains=term)
        | Q(keywords__icontains=term)
        | Q(category__name__icontains=term)
        | Q(gemstone_type__name__icontains=term)
    ).distinct()


@api_view(["GET"])
def health_check(request):
    return Response(
        {
            "status": "ok",
            "products": Product.objects.count(),
            "categories": Category.objects.count(),
            "gemstones": GemstoneType.objects.count(),
            "materials": Material.objects.count(),
        }
    )


@catalog_cache
class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        # Annotate once instead of one COUNT(*) per category row (N+1).
        qs = super().get_queryset().annotate(annotated_product_count=Count("products"))
        group = self.request.query_params.get("group")
        if group in ("gemstones", "jewellery"):
            qs = qs.filter(group=group)
        return qs


@catalog_cache
class GemstoneTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = GemstoneType.objects.all()
    serializer_class = GemstoneTypeSerializer
    lookup_field = "slug"
    pagination_class = None


@catalog_cache
class MaterialViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    lookup_field = "slug"
    pagination_class = None


@catalog_cache
class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    lookup_field = "slug"
    search_fields = ["name", "short_description", "origin", "cut_style", "sku"]
    ordering_fields = ["price", "carat_weight", "created_at", "name"]

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == "retrieve" else ProductListSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["category_counts"] = get_category_counts()
        return ctx

    def get_queryset(self):
        qs = (
            Product.objects.select_related("category", "gemstone_type", "material")
            .prefetch_related("images")
            .all()
        )
        p = self.request.query_params

        if cat := p.get("category"):
            qs = qs.filter(category__slug=cat)
        if group := p.get("group"):
            qs = qs.filter(category__group=group)
        if gem := p.get("gemstone"):
            qs = qs.filter(gemstone_type__slug=gem)
        if mat := p.get("material"):
            qs = qs.filter(material__slug=mat)
        if min_price := p.get("min_price"):
            qs = qs.filter(price__gte=parse_decimal(min_price, "min_price"))
        if max_price := p.get("max_price"):
            qs = qs.filter(price__lte=parse_decimal(max_price, "max_price"))
        if p.get("featured") in ("true", "1"):
            qs = qs.filter(is_featured=True)
        if p.get("new_arrival") in ("true", "1"):
            qs = qs.filter(is_new_arrival=True)
        if p.get("best_seller") in ("true", "1"):
            qs = qs.filter(is_best_seller=True)
        if p.get("supports_3d") in ("true", "1"):
            qs = qs.filter(supports_3d=True)
        if search := (p.get("q") or p.get("search") or "").strip()[:100]:
            qs = filter_by_search(qs, search)
        sort = p.get("sort") or p.get("ordering")
        allowed_sorts = {
            "price_asc": "price",
            "price_desc": "-price",
            "newest": "-created_at",
            "carat_desc": "-carat_weight",
            "price": "price",
            "-price": "-price",
            "-created_at": "-created_at",
        }
        if sort in allowed_sorts:
            qs = qs.order_by(allowed_sorts[sort])
        return qs


class SearchAPIView(APIView):
    def get(self, request):
        q = (request.query_params.get("q") or "").strip()[:100]
        if not q:
            return Response({"query": "", "products": [], "categories": []})
        products = filter_by_search(
            Product.objects.select_related("category", "gemstone_type", "material").prefetch_related("images"),
            q,
        ).annotate(rank=SearchRank("search_vector", SearchQuery(q, config="english", search_type="websearch"))).order_by("-rank", "-is_featured", "id")[:24]
        categories = Category.objects.filter(
            Q(name__icontains=q) | Q(description__icontains=q)
        ).annotate(annotated_product_count=Count("products"))[:10]
        return Response(
            {
                "query": q,
                "products": ProductListSerializer(
                    products, many=True, context={"category_counts": get_category_counts()}
                ).data,
                "categories": CategorySerializer(categories, many=True).data,
            }
        )


class AdminDashboardAPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        products = (
            Product.objects.select_related("category", "gemstone_type", "material")
            .prefetch_related("images")
            .order_by("name")
        )
        categories = list(Category.objects.annotate(annotated_product_count=Count("products")))
        category_counts = {c.id: c.annotated_product_count for c in categories}
        orders = Order.objects.prefetch_related("items")
        paid_revenue = (
            Order.objects.filter(payment_status="paid").aggregate(total=Sum("total_amount"))["total"]
            or Decimal("0.00")
        )

        return Response(
            {
                "summary": {
                    "total_products": products.count(),
                    "total_categories": len(categories),
                    "total_orders": Order.objects.count(),
                    "paid_revenue": paid_revenue,
                    "low_stock_products": products.filter(
                        stock_quantity__gt=0, stock_quantity__lte=5
                    ).count(),
                    "out_of_stock_products": products.filter(stock_quantity=0).count(),
                },
                "products": ProductListSerializer(
                    products, many=True, context={"category_counts": category_counts}
                ).data,
                "categories": CategorySerializer(categories, many=True).data,
                "recent_orders": OrderSerializer(orders[:8], many=True).data,
            }
        )


class CartAPIView(APIView):
    def _get_cart(self, request) -> Cart:
        session_key = resolve_session_key(request)
        cart, _ = Cart.objects.get_or_create(
            session_key=session_key,
            defaults={"user": request.user if request.user.is_authenticated else None},
        )
        return cart

    def _serialize_cart(self, cart: Cart):
        hydrated = (
            Cart.objects.prefetch_related(
                "items__product__category",
                "items__product__gemstone_type",
                "items__product__material",
                "items__product__images",
                "items__selected_gemstone",
                "items__selected_material",
            )
            .get(pk=cart.pk)
        )
        return CartSerializer(
            hydrated, context={"category_counts": get_category_counts()}
        ).data

    def get(self, request):
        cart = self._get_cart(request)
        return Response(self._serialize_cart(cart))

    def post(self, request):
        cart = self._get_cart(request)
        product = get_object_or_404(Product, id=parse_int(request.data.get("product_id"), "product_id", default=0, minimum=0, maximum=2**31 - 1))
        gem_slug = request.data.get("gemstone_slug")
        mat_slug = request.data.get("material_slug")
        ring_size = str(request.data.get("ring_size") or "7")[:20]
        qty = parse_int(request.data.get("quantity"), "quantity")

        gem = GemstoneType.objects.filter(slug=gem_slug).first() if gem_slug else product.gemstone_type
        mat = Material.objects.filter(slug=mat_slug).first() if mat_slug else product.material

        unit_price = Decimal(product.price)
        if mat and product.material_id != mat.id:
            base_surcharge = product.material.price_surcharge if product.material else Decimal("0.00")
            unit_price = max(Decimal("0.00"), unit_price - base_surcharge + mat.price_surcharge)

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            selected_gemstone=gem,
            selected_material=mat,
            ring_size=ring_size,
            defaults={"quantity": qty, "unit_price": unit_price},
        )
        if not created:
            item.quantity += qty
            item.unit_price = unit_price
            item.save()

        return Response(self._serialize_cart(cart), status=status.HTTP_201_CREATED)

    def patch(self, request):
        cart = self._get_cart(request)
        item = get_object_or_404(
            CartItem,
            id=parse_int(request.data.get("item_id"), "item_id", default=0, minimum=0, maximum=2**31 - 1),
            cart=cart,
        )
        qty = parse_int(request.data.get("quantity"), "quantity", default=1, minimum=0)
        if qty <= 0:
            item.delete()
        else:
            item.quantity = qty
            item.save()
        return Response(self._serialize_cart(cart))

    def delete(self, request):
        cart = self._get_cart(request)
        item_id = request.query_params.get("item_id") or request.data.get("item_id")
        if item_id:
            CartItem.objects.filter(
                id=parse_int(item_id, "item_id", default=0, minimum=0, maximum=2**31 - 1),
                cart=cart,
            ).delete()
        else:
            cart.items.all().delete()
        return Response(self._serialize_cart(cart))


class WishlistAPIView(APIView):
    def get(self, request):
        session_key = resolve_session_key(request)
        items = WishlistItem.objects.filter(session_key=session_key).select_related(
            "product__category", "product__gemstone_type", "product__material"
        ).prefetch_related("product__images")
        return Response(
            WishlistItemSerializer(
                items, many=True, context={"category_counts": get_category_counts()}
            ).data
        )

    def post(self, request):
        session_key = resolve_session_key(request)
        product = get_object_or_404(Product, id=parse_int(request.data.get("product_id"), "product_id", default=0, minimum=0, maximum=2**31 - 1))
        obj, created = WishlistItem.objects.get_or_create(
            session_key=session_key,
            product=product,
            defaults={"user": request.user if request.user.is_authenticated else None},
        )
        if not created:
            obj.delete()
            return Response({"wishlisted": False, "product_id": product.id})
        return Response({"wishlisted": True, "product_id": product.id}, status=status.HTTP_201_CREATED)

    def delete(self, request):
        session_key = resolve_session_key(request)
        product_id = parse_int(request.query_params.get("product_id"), "product_id", default=0, minimum=0, maximum=2**31 - 1)
        WishlistItem.objects.filter(session_key=session_key, product_id=product_id).delete()
        return Response({"deleted": True})


class OrderListCreateAPIView(APIView):
    throttle_classes = [SubmitRateThrottle]

    def get(self, request):
        session_key = resolve_session_key(request)
        qs = Order.objects.prefetch_related("items")
        if request.user.is_authenticated:
            qs = qs.filter(Q(user=request.user) | Q(session_key=session_key))
        else:
            qs = qs.filter(session_key=session_key)
        return Response(OrderSerializer(qs, many=True).data)

    @transaction.atomic
    def post(self, request):
        details = OrderInputSerializer(data=request.data)
        details.is_valid(raise_exception=True)
        info = details.validated_data
        session_key = resolve_session_key(request)
        cart = Cart.objects.filter(session_key=session_key).prefetch_related(
            "items__product", "items__selected_gemstone", "items__selected_material"
        ).first()

        items_payload = request.data.get("items") or []
        if cart and cart.items.exists():
            line_sources = [
                {
                    "product": ci.product,
                    "gemstone": ci.selected_gemstone.name if ci.selected_gemstone else "",
                    "material": ci.selected_material.name if ci.selected_material else "",
                    "ring_size": ci.ring_size,
                    "quantity": ci.quantity,
                    "unit_price": ci.unit_price,
                }
                for ci in cart.items.all()
            ]
        elif items_payload:
            line_sources = []
            if not isinstance(items_payload, list) or len(items_payload) > 50:
                raise ValidationError({"items": "A list of at most 50 items is required."})
            for row in items_payload:
                if not isinstance(row, dict):
                    raise ValidationError({"items": "Invalid item."})
                prod = get_object_or_404(
                    Product,
                    id=parse_int(row.get("product_id"), "product_id", default=0, minimum=0, maximum=2**31 - 1),
                )
                line_sources.append(
                    {
                        "product": prod,
                        "gemstone": prod.gemstone_type.name if prod.gemstone_type else "",
                        "material": prod.material.name if prod.material else "",
                        "ring_size": str(row.get("ring_size") or "7")[:20],
                        "quantity": parse_int(row.get("quantity"), "quantity"),
                        # Security: price is always the server-side catalog price.
                        "unit_price": Decimal(prod.price),
                    }
                )
        else:
            return Response(
                {"detail": "Cart is empty. Add items before placing an order."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = sum(ls["unit_price"] * ls["quantity"] for ls in line_sources)
        shipping_fee = Decimal("0.00") if subtotal >= Decimal("500.00") else Decimal("35.00")
        total = subtotal + shipping_fee

        order = Order.objects.create(
            order_number=f"SBG-{uuid.uuid4().hex[:8].upper()}",
            user=request.user if request.user.is_authenticated else None,
            session_key=session_key,
            full_name=info["full_name"],
            email=info["email"],
            phone=info["phone"],
            shipping_address=info["shipping_address"],
            city=info["city"],
            postal_code=info["postal_code"],
            country=info["country"],
            payment_method=info["payment_method"],
            payment_status="paid",
            order_status="confirmed",
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total_amount=total,
        )

        for ls in line_sources:
            prod = ls["product"]
            OrderItem.objects.create(
                order=order,
                product=prod,
                product_name=prod.name,
                gemstone_name=ls["gemstone"],
                material_name=ls["material"],
                ring_size=ls["ring_size"],
                quantity=ls["quantity"],
                unit_price=ls["unit_price"],
            )
            if prod.stock_quantity >= ls["quantity"]:
                prod.stock_quantity -= ls["quantity"]
                prod.save(update_fields=["stock_quantity"])

        if cart:
            cart.items.all().delete()

        logger.info("Order %s created (total=%s)", order.order_number, total)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class ReviewListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    pagination_class = None
    throttle_classes = [SubmitRateThrottle]

    def get_queryset(self):
        qs = Review.objects.all()
        if product_id := self.request.query_params.get("product"):
            qs = qs.filter(product_id=parse_int(product_id, "product", default=0, minimum=0, maximum=2**31 - 1))
        return qs


class ContactCreateAPIView(generics.CreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    throttle_classes = [SubmitRateThrottle]


@api_view(["POST"])
@throttle_classes([AuthRateThrottle])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": {"id": user.id, "username": user.username, "email": user.email}},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@throttle_classes([AuthRateThrottle])
def login_user(request):
    username = request.data.get("username", "")
    password = request.data.get("password", "")
    if not isinstance(username, str) or not isinstance(password, str) or not username or not password:
        return Response({"detail": "Username and password are required."}, status=status.HTTP_400_BAD_REQUEST)
    user = authenticate(request, username=username[:150], password=password[:128])
    if not user:
        logger.warning("Failed login attempt for username=%r", username[:150])
        return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": {"id": user.id, "username": user.username, "email": user.email}})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    u = request.user
    return Response({"id": u.id, "username": u.username, "email": u.email, "first_name": u.first_name, "last_name": u.last_name})
