from decimal import Decimal
import uuid

from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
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


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        qs = super().get_queryset()
        group = self.request.query_params.get("group")
        if group in ("gemstones", "jewellery"):
            qs = qs.filter(group=group)
        return qs


class GemstoneTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = GemstoneType.objects.all()
    serializer_class = GemstoneTypeSerializer
    lookup_field = "slug"
    pagination_class = None


class MaterialViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    lookup_field = "slug"
    pagination_class = None


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    lookup_field = "slug"
    search_fields = ["name", "short_description", "origin", "cut_style", "sku"]
    ordering_fields = ["price", "carat_weight", "created_at", "name"]

    def get_serializer_class(self):
        return ProductDetailSerializer if self.action == "retrieve" else ProductListSerializer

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
            qs = qs.filter(price__gte=min_price)
        if max_price := p.get("max_price"):
            qs = qs.filter(price__lte=max_price)
        if p.get("featured") in ("true", "1"):
            qs = qs.filter(is_featured=True)
        if p.get("new_arrival") in ("true", "1"):
            qs = qs.filter(is_new_arrival=True)
        if p.get("best_seller") in ("true", "1"):
            qs = qs.filter(is_best_seller=True)
        if p.get("supports_3d") in ("true", "1"):
            qs = qs.filter(supports_3d=True)
        if search := p.get("q") or p.get("search"):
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
        q = (request.query_params.get("q") or "").strip()
        if not q:
            return Response({"query": "", "products": [], "categories": []})
        products = filter_by_search(
            Product.objects.select_related("category", "gemstone_type", "material").prefetch_related("images"),
            q,
        ).annotate(rank=SearchRank("search_vector", SearchQuery(q, config="english", search_type="websearch"))).order_by("-rank", "-is_featured", "id")[:24]
        categories = Category.objects.filter(
            Q(name__icontains=q) | Q(description__icontains=q)
        )[:10]
        return Response(
            {
                "query": q,
                "products": ProductListSerializer(products, many=True).data,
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
        orders = Order.objects.prefetch_related("items")
        paid_revenue = (
            Order.objects.filter(payment_status="paid").aggregate(total=Sum("total_amount"))["total"]
            or Decimal("0.00")
        )

        return Response(
            {
                "summary": {
                    "total_products": products.count(),
                    "total_categories": Category.objects.count(),
                    "total_orders": Order.objects.count(),
                    "paid_revenue": paid_revenue,
                    "low_stock_products": products.filter(
                        stock_quantity__gt=0, stock_quantity__lte=5
                    ).count(),
                    "out_of_stock_products": products.filter(stock_quantity=0).count(),
                },
                "products": ProductListSerializer(products, many=True).data,
                "categories": CategorySerializer(Category.objects.all(), many=True).data,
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

    def get(self, request):
        cart = self._get_cart(request)
        return Response(CartSerializer(cart).data)

    def post(self, request):
        cart = self._get_cart(request)
        product = get_object_or_404(Product, id=request.data.get("product_id"))
        gem_slug = request.data.get("gemstone_slug")
        mat_slug = request.data.get("material_slug")
        ring_size = str(request.data.get("ring_size") or "7")
        qty = max(1, int(request.data.get("quantity") or 1))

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

        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)

    def patch(self, request):
        cart = self._get_cart(request)
        item = get_object_or_404(CartItem, id=request.data.get("item_id"), cart=cart)
        qty = int(request.data.get("quantity", 1))
        if qty <= 0:
            item.delete()
        else:
            item.quantity = qty
            item.save()
        return Response(CartSerializer(cart).data)

    def delete(self, request):
        cart = self._get_cart(request)
        item_id = request.query_params.get("item_id") or request.data.get("item_id")
        if item_id:
            CartItem.objects.filter(id=item_id, cart=cart).delete()
        else:
            cart.items.all().delete()
        return Response(CartSerializer(cart).data)


class WishlistAPIView(APIView):
    def get(self, request):
        session_key = resolve_session_key(request)
        items = WishlistItem.objects.filter(session_key=session_key).select_related(
            "product__category", "product__gemstone_type", "product__material"
        ).prefetch_related("product__images")
        return Response(WishlistItemSerializer(items, many=True).data)

    def post(self, request):
        session_key = resolve_session_key(request)
        product = get_object_or_404(Product, id=request.data.get("product_id"))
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
        product_id = request.query_params.get("product_id")
        WishlistItem.objects.filter(session_key=session_key, product_id=product_id).delete()
        return Response({"deleted": True})


class OrderListCreateAPIView(APIView):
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
            for row in items_payload:
                prod = get_object_or_404(Product, id=row["product_id"])
                line_sources.append(
                    {
                        "product": prod,
                        "gemstone": row.get("gemstone_name") or (prod.gemstone_type.name if prod.gemstone_type else ""),
                        "material": row.get("material_name") or (prod.material.name if prod.material else ""),
                        "ring_size": str(row.get("ring_size") or "7"),
                        "quantity": max(1, int(row.get("quantity") or 1)),
                        "unit_price": Decimal(str(row.get("unit_price") or prod.price)),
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
            full_name=request.data.get("full_name", ""),
            email=request.data.get("email", ""),
            phone=request.data.get("phone", ""),
            shipping_address=request.data.get("shipping_address", ""),
            city=request.data.get("city", ""),
            postal_code=request.data.get("postal_code", ""),
            country=request.data.get("country", "India"),
            payment_method=request.data.get("payment_method", "card"),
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

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class ReviewListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Review.objects.all()
        if product_id := self.request.query_params.get("product"):
            qs = qs.filter(product_id=product_id)
        return qs


class ContactCreateAPIView(generics.CreateAPIView):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"


@api_view(["POST"])
@throttle_classes([ScopedRateThrottle])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": {"id": user.id, "username": user.username, "email": user.email}},
        status=status.HTTP_201_CREATED,
    )


register_user.cls.throttle_scope = "auth"


@api_view(["POST"])
@throttle_classes([ScopedRateThrottle])
def login_user(request):
    username = request.data.get("username", "")
    password = request.data.get("password", "")
    user = authenticate(request, username=username, password=password)
    if not user:
        return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": {"id": user.id, "username": user.username, "email": user.email}})


login_user.cls.throttle_scope = "auth"


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    u = request.user
    return Response({"id": u.id, "username": u.username, "email": u.email, "first_name": u.first_name, "last_name": u.last_name})
