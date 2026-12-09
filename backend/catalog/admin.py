from django.contrib import admin
from .models import (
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
    Profile,
    Review,
    WishlistItem,
)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "category", "price", "stock_quantity", "supports_3d", "is_featured")
    list_filter = ("category", "gemstone_type", "material", "supports_3d", "is_featured")
    search_fields = ("sku", "name", "origin")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline]


admin.site.register(Category)
admin.site.register(GemstoneType)
admin.site.register(Material)
admin.site.register(Review)
admin.site.register(Profile)
admin.site.register(Cart)
admin.site.register(CartItem)
admin.site.register(WishlistItem)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(Contact)
