"""Rutas de la API REST.

Cada aplicación expone sus endpoints mediante un ``DefaultRouter``. Todas las
rutas se montan bajo el prefijo ``/api/`` para mantenerlas separadas de las
páginas HTML, evitando duplicar nombres de ruta entre aplicaciones.
"""

from django.urls import include, path
from rest_framework.authtoken.views import obtain_auth_token
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # Autenticación JWT (Bearer <token>) para el frontend React JS
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth-token/", obtain_auth_token, name="api_token_auth"),
    path("", include("accounts.api_urls")),
    path("", include("organizations.api_urls")),
    path("", include("players.api_urls")),
    path("", include("staff.api_urls")),
    path("", include("matches.api_urls")),
    path("", include("training.api_urls")),
]