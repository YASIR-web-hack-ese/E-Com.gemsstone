from django.conf import settings
from django.contrib.postgres.indexes import GinIndex
from django.contrib.postgres.search import SearchVectorField
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Category(models.Model):
    GROUP_CHOICES = [
        ("gemstones", "Gemstones"),
        ("jewellery", "Jewellery"),
    ]

    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=160)
    group = models.CharField(max_length=40, choices=GROUP_CHOICES, db_index=True)
    description = models.TextField(blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "categories"
        app_label = "catalog"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name


class GemstoneType(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=160)
    webgi_material_key = models.CharField(max_length=120, blank=True)
    hex_color = models.CharField(max_length=16, default="#D4AF37")
    crystal_system = models.CharField(max_length=80, blank=True)
    mohs_hardness = models.CharField(max_length=32, blank=True)
    chemical_formula = models.CharField(max_length=120, blank=True)
    origin = models.CharField(max_length=160, blank=True)
    swatch_image = models.CharField(max_length=500, blank=True)

    class Meta:
        db_table = "gemstone_types"
        app_label = "catalog"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Material(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=160)
    raw_key = models.CharField(max_length=120, blank=True)
    purity = models.CharField(max_length=32, blank=True)
    hex_color = models.CharField(max_length=16, default="#D4AF37")
    price_surcharge = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    swatch_image = models.CharField(max_length=500, blank=True)

    class Meta:
        db_table = "materials"
        app_label = "catalog"
        ordering = ["price_surcharge"]

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    sku = models.CharField(max_length=64, unique=True)
    slug = models.SlugField(max_length=180, unique=True)
    name = models.CharField(max_length=220)
    category = models.ForeignKey(Category, related_name="products", on_delete=models.CASCADE)
    gemstone_type = models.ForeignKey(
        GemstoneType, related_name="products", null=True, blank=True, on_delete=models.SET_NULL
    )
    material = models.ForeignKey(
        Material, related_name="products", null=True, blank=True, on_delete=models.SET_NULL
    )
    short_description = models.CharField(max_length=400, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2, db_index=True)
    compare_at_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    carat_weight = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    weight_grams = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    origin = models.CharField(max_length=160, blank=True)
    cut_style = models.CharField(max_length=120, blank=True)
    clarity_grade = models.CharField(max_length=80, blank=True)
    certification = models.CharField(max_length=120, blank=True)
    stock_quantity = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False, db_index=True)
    is_new_arrival = models.BooleanField(default=False, db_index=True)
    is_best_seller = models.BooleanField(default=False, db_index=True)
    supports_3d = models.BooleanField(default=False)
    model_3d_url = models.CharField(max_length=500, null=True, blank=True)
    specifications = models.JSONField(default=dict, blank=True)
    keywords = models.TextField(blank=True)
    search_vector = SearchVectorField(null=True, blank=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "products"
        app_label = "catalog"
        ordering = ["-is_featured", "id"]
        indexes = [GinIndex(fields=["search_vector"], name="products_search_gin")]

    def __str__(self) -> str:
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(Product, related_name="images", on_delete=models.CASCADE)
    image_url = models.CharField(max_length=500)
    alt_text = models.CharField(max_length=255, blank=True)
    credit = models.CharField(max_length=300, blank=True)
    source_url = models.CharField(max_length=500, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.IntegerField(default=0)

    class Meta:
        db_table = "product_images"
        app_label = "catalog"
        ordering = ["sort_order", "id"]


class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, related_name="profile", on_delete=models.CASCADE)
    city = models.CharField(max_length=200, blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    bio = models.CharField(max_length=500, blank=True)
    profile_image = models.CharField(max_length=500, blank=True)

    class Meta:
        db_table = "profiles"
        app_label = "catalog"


class Review(models.Model):
    product = models.ForeignKey(
        Product, related_name="reviews", null=True, blank=True, on_delete=models.SET_NULL
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="reviews", null=True, blank=True, on_delete=models.SET_NULL
    )
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True)
    city = models.CharField(max_length=200, blank=True)
    rating = models.PositiveSmallIntegerField(
        default=5, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    review = models.TextField()
    image_url = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "reviews"
        app_label = "catalog"
        ordering = ["-created_at", "id"]


class Cart(models.Model):
    session_key = models.CharField(max_length=120, unique=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="carts", null=True, blank=True, on_delete=models.SET_NULL
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "carts"
        app_label = "catalog"


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    selected_gemstone = models.ForeignKey(
        GemstoneType, null=True, blank=True, on_delete=models.SET_NULL
    )
    selected_material = models.ForeignKey(
        Material, null=True, blank=True, on_delete=models.SET_NULL
    )
    ring_size = models.CharField(max_length=32, default="7")
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "cart_items"
        app_label = "catalog"


class WishlistItem(models.Model):
    session_key = models.CharField(max_length=120, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="wishlist_items", null=True, blank=True, on_delete=models.SET_NULL
    )
    product = models.ForeignKey(Product, related_name="wishlisted_by", on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "wishlists"
        app_label = "catalog"
        unique_together = [("session_key", "product")]


class Order(models.Model):
    order_number = models.CharField(max_length=40, unique=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, related_name="orders", null=True, blank=True, on_delete=models.SET_NULL
    )
    session_key = models.CharField(max_length=120, blank=True)
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    shipping_address = models.TextField()
    city = models.CharField(max_length=120)
    postal_code = models.CharField(max_length=32)
    country = models.CharField(max_length=100, default="India")
    payment_method = models.CharField(max_length=60, default="card")
    payment_status = models.CharField(max_length=40, default="paid")
    order_status = models.CharField(max_length=40, default="confirmed")
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    shipping_fee = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "orders"
        app_label = "catalog"
        ordering = ["-created_at"]


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, null=True, on_delete=models.SET_NULL)
    product_name = models.CharField(max_length=220)
    gemstone_name = models.CharField(max_length=160, blank=True)
    material_name = models.CharField(max_length=160, blank=True)
    ring_size = models.CharField(max_length=32, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "order_items"
        app_label = "catalog"


class Contact(models.Model):
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=20, blank=True)
    query = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "contacts"
        app_label = "catalog"
