from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import SimpleTestCase
from rest_framework.test import APITestCase


class HealthCheckTests(SimpleTestCase):
    def test_root_health_endpoint_returns_success(self):
        with (
            patch("api.views.Product.objects.count", return_value=0),
            patch("api.views.Category.objects.count", return_value=0),
            patch("api.views.GemstoneType.objects.count", return_value=0),
            patch("api.views.Material.objects.count", return_value=0),
        ):
            response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")


class SessionKeyCorsPreflightTests(SimpleTestCase):
    def test_allows_frontend_session_key_header(self):
        response = self.client.options(
            "/api/products/",
            HTTP_ORIGIN="http://localhost:3001",
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="GET",
            HTTP_ACCESS_CONTROL_REQUEST_HEADERS="x-session-key,content-type",
        )

        self.assertEqual(response.status_code, 200)
        allowed_headers = response.headers["Access-Control-Allow-Headers"]
        self.assertIn("x-session-key", allowed_headers.lower())


class AdminDashboardAccessTests(APITestCase):
    def test_dashboard_requires_staff_access(self):
        response = self.client.get("/api/admin/dashboard/")
        self.assertEqual(response.status_code, 401)

        customer = User.objects.create_user(username="customer", password="test-password")
        self.client.force_authenticate(user=customer)
        response = self.client.get("/api/admin/dashboard/")
        self.assertEqual(response.status_code, 403)

    def test_staff_can_load_dashboard_data(self):
        staff_user = User.objects.create_user(
            username="staff",
            password="test-password",
            is_staff=True,
        )
        self.client.force_authenticate(user=staff_user)

        response = self.client.get("/api/admin/dashboard/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            set(response.data),
            {"summary", "products", "categories", "recent_orders"},
        )
        self.assertIn("paid_revenue", response.data["summary"])
