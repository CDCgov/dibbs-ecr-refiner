from fastapi import APIRouter, FastAPI, Request

from app.api.auth.handlers import auth_router, get_login_redirect_uri

INTERNAL_HOST = "refiner.internal.example.azurecontainerapps.io"


def _request(host: str = INTERNAL_HOST) -> Request:
    # Mirror how main.py mounts the auth routes under /api
    router = APIRouter(prefix="/api")
    router.include_router(auth_router)
    app = FastAPI()
    app.include_router(router)

    return Request(
        {
            "type": "http",
            "method": "GET",
            "scheme": "http",
            "path": "/api/login",
            "root_path": "",
            "query_string": b"",
            "headers": [(b"host", host.encode())],
            "server": (host, 80),
            "app": app,
            "router": app.router,
        }
    )


def test_local_env_defaults_to_localhost() -> None:
    uri = get_login_redirect_uri(_request(), env="local", app_base_url=None)

    assert uri == "http://localhost:8080/api/auth/callback"


def test_app_base_url_overrides_local_default() -> None:
    uri = get_login_redirect_uri(
        _request(), env="local", app_base_url="http://localhost:9090"
    )

    assert uri == "http://localhost:9090/api/auth/callback"


def test_falls_back_to_request_host_over_https() -> None:
    uri = get_login_redirect_uri(
        _request(host="refiner.example.com"), env="demo", app_base_url=None
    )

    assert uri == "https://refiner.example.com/api/auth/callback"


def test_app_base_url_replaces_request_host() -> None:
    uri = get_login_redirect_uri(
        _request(), env="demo", app_base_url="https://refiner.example.com"
    )

    assert uri == "https://refiner.example.com/api/auth/callback"


def test_app_base_url_trailing_slash_is_ignored() -> None:
    uri = get_login_redirect_uri(
        _request(), env="demo", app_base_url="https://refiner.example.com/"
    )

    assert uri == "https://refiner.example.com/api/auth/callback"
