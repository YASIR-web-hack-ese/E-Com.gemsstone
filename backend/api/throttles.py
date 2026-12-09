from rest_framework.throttling import AnonRateThrottle


class AuthRateThrottle(AnonRateThrottle):
    """Brute-force protection for login / register (keyed by client IP)."""

    scope = "auth"


class SubmitRateThrottle(AnonRateThrottle):
    """Limits write-heavy public forms (orders, reviews, contact). POST only."""

    scope = "submit"

    def allow_request(self, request, view):
        if request.method != "POST":
            return True
        return super().allow_request(request, view)
