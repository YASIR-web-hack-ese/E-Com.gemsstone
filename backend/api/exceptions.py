import logging

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger("api")


def api_exception_handler(exc, context):
    """DRF handler that logs server errors and never leaks internals to clients."""
    response = exception_handler(exc, context)
    view = context.get("view")
    view_name = view.__class__.__name__ if view else "unknown"

    if response is None:
        logger.exception("Unhandled error in %s", view_name, exc_info=exc)
        return Response(
            {"detail": "An unexpected error occurred. Please try again later."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    if response.status_code >= 500:
        logger.error("Server error %s in %s: %s", response.status_code, view_name, exc)
    return response
