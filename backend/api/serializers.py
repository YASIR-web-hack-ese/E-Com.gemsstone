from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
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
    ProductImage,
    Review,
    WishlistItem,
)


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    def get_product_count(self, obj: Category) -> int:
        # Uses queryset annotation or precomputed context map (eliminates N+1 COUNT queries).
        annotated = getattr(obj, "annotated_product_count", None)
        if annotated is not None:
            return annotated
        counts = self.context.get("category_counts")
        if counts is not None:
            return counts.get(obj.id, 0)
        return obj.products.count()

    class Meta:
        model = Category
        fields = [
            "id",
            "slug",
            "name",
            "group",
            "description",
            "image_url",
            "is_featured",
            "product_count",
        ]


class GemstoneTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = GemstoneType
        fields = [
            "id",
            "slug",
            "name",
            "webgi_material_key",
            "hex_color",
            "crystal_system",
            "mohs_hardness",
            "chemical_formula",
            "origin",
            "swatch_image",
        ]


class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = [
            "id",
            "slug",
            "name",
            "raw_key",
            "purity",
            "hex_color",
            "price_surcharge",
            "swatch_image",
        ]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image_url", "alt_text", "credit", "source_url", "is_primary", "sort_order"]


class ProductListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    gemstone_type = GemstoneTypeSerializer(read_only=True)
    material = MaterialSerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "slug",
            "name",
            "category",
            "gemstone_type",
            "material",
            "short_description",
            "price",
            "compare_at_price",
            "carat_weight",
            "weight_grams",
            "origin",
            "cut_style",
            "clarity_grade",
            "certification",
            "stock_quantity",
            "is_featured",
            "is_new_arrival",
            "is_best_seller",
            "supports_3d",
            "model_3d_url",
            "specifications",
            "primary_image",
        ]

    def get_primary_image(self, obj: Product) -> str:
        # Work on the prefetched images in Python; .filter() would re-query per product.
        images = list(obj.images.all())
        primary = next((img for img in images if img.is_primary), None) or (images[0] if images else None)
        return primary.image_url if primary else obj.category.image_url


class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    related_products = serializers.SerializerMethodField()

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            "description",
            "images",
            "related_products",
        ]

    def get_related_products(self, obj: Product):
        qs = (
            Product.objects.filter(category=obj.category)
            .exclude(id=obj.id)
            .select_related("category", "gemstone_type", "material")
            .prefetch_related("images")[:4]
        )
        return ProductListSerializer(qs, many=True, context=self.context).data


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = [
            "id",
            "product",
            "name",
            "email",
            "city",
            "rating",
            "review",
            "image_url",
            "created_at",
        ]
        extra_kwargs = {"email": {"write_only": True, "required": False}}

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    selected_gemstone = GemstoneTypeSerializer(read_only=True)
    selected_material = MaterialSerializer(read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product",
            "selected_gemstone",
            "selected_material",
            "ring_size",
            "quantity",
            "unit_price",
            "line_total",
        ]

    def get_line_total(self, obj: CartItem) -> str:
        return f"{obj.unit_price * obj.quantity:.2f}"


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "session_key", "items", "subtotal", "total_items", "updated_at"]

    def get_subtotal(self, obj: Cart) -> str:
        total = sum(i.unit_price * i.quantity for i in obj.items.all())
        return f"{total:.2f}"

    def get_total_items(self, obj: Cart) -> int:
        return sum(i.quantity for i in obj.items.all())


class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ["id", "product", "created_at"]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product_id",
            "product_name",
            "gemstone_name",
            "material_name",
            "ring_size",
            "quantity",
            "unit_price",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "full_name",
            "email",
            "phone",
            "shipping_address",
            "city",
            "postal_code",
            "country",
            "payment_method",
            "payment_status",
            "order_status",
            "subtotal",
            "shipping_fee",
            "total_amount",
            "created_at",
            "items",
        ]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, max_length=128)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "password"]

    def validate(self, attrs):
        validate_password(attrs["password"], User(username=attrs.get("username", ""), email=attrs.get("email", "")))
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = ["id", "name", "phone", "query", "created_at"]
