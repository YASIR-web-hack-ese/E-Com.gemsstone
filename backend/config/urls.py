from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from api.views import health_check

urlpatterns = [
    path("health", health_check, name="root-health"),
    path("admin/", admin.site.urls),
    path("api/", include("routes.urls")),
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
]
