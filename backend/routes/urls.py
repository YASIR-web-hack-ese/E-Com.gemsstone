from django.urls import include, path
from rest_framework.routers import DefaultRouter

from api import views

router = DefaultRouter()
router.register("categories", views.CategoryViewSet, basename="category")
router.register("products", views.ProductViewSet, basename="product")
router.register("gemstones", views.GemstoneTypeViewSet, basename="gemstone")
router.register("materials", views.MaterialViewSet, basename="material")

urlpatterns = [
    path("health/", views.health_check, name="health"),
    path("admin/dashboard/", views.AdminDashboardAPIView.as_view(), name="admin-dashboard"),
    path("search/", views.SearchAPIView.as_view(), name="search"),
    path("cart/", views.CartAPIView.as_view(), name="cart"),
    path("wishlist/", views.WishlistAPIView.as_view(), name="wishlist"),
    path("orders/", views.OrderListCreateAPIView.as_view(), name="orders"),
    path("reviews/", views.ReviewListCreateAPIView.as_view(), name="reviews"),
    path("contact/", views.ContactCreateAPIView.as_view(), name="contact"),
    path("auth/register/", views.register_user, name="auth-register"),
    path("auth/login/", views.login_user, name="auth-login"),
    path("auth/me/", views.current_user, name="auth-me"),
    path("", include(router.urls)),
]
