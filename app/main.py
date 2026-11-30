import httpx
from httpx_curl_cffi import AsyncCurlTransport, CurlOpt
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
import os
from urllib.parse import urlparse
from dotenv import load_dotenv
load_dotenv()

KEITARO_API_URL = os.getenv("KEITARO_API_URL")
if KEITARO_API_URL is None or len(KEITARO_API_URL) == 0:
    raise Exception("KEITARO_API_URL not found in .env")
  
KEITARO_API_KEY = os.getenv("KEITARO_API_KEY")
if KEITARO_API_KEY is None or len(KEITARO_API_KEY) == 0:
    raise Exception("KEITARO_API_KEY not found in .env")

ALLOW_CORS = os.getenv("ALLOW_CORS")

# Заголовки, которые нельзя пробрасывать как есть
HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade",
}

IMPERSONATION_HEADERS = {
    "host", "user-agent", "accept", "accept-language",
    "sec-ch-ua", "sec-ch-ua-mobile", "sec-ch-ua-platform",
    "sec-fetch-dest", "sec-fetch-mode", "sec-fetch-site", "sec-fetch-user",
}

client: httpx.AsyncClient | None = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global client
    # Создаём httpx-клиент, но с транспортом curl_cffi для TLS-имперсонации
    client = httpx.AsyncClient(
        transport=AsyncCurlTransport(
            impersonate="safari",          # можно "safari", "firefox" и т.д.
            default_headers=True,          # curl_cffi сам выставит браузерные заголовки
            curl_options={CurlOpt.FRESH_CONNECT: True},  # для параллельных запросов
        ),
        timeout=30.0,
        follow_redirects=True,
    )
    yield
    await client.aclose()


app = FastAPI(lifespan=lifespan)


@app.api_route(
    "/api/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"],
)
async def proxy_api(path: str, request: Request) -> Response:
    # --- CORS preflight is answered locally; Keitaro has no CORS support ---
    if request.method == "OPTIONS":
        cors_headers = {}
        if ALLOW_CORS is not None and len(ALLOW_CORS) > 0:
            cors_headers = {
                "Access-Control-Allow-Origin": ALLOW_CORS,
                "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS",
                "Access-Control-Allow-Headers": request.headers.get(
                    "access-control-request-headers", "Content-Type"
                ),
                "Access-Control-Max-Age": "86400",
            }
        return Response(status_code=204, headers=cors_headers)

    # --- собираем URL: KEITARO_API_URL + path + query string ---
    url = f"{KEITARO_API_URL.rstrip('/')}/{path}"
    if request.url.query:
        url += "?" + request.url.query

    # --- заголовки запроса (без Host и hop-by-hop) ---
    fwd_headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() not in HOP_BY_HOP
        and k.lower() not in IMPERSONATION_HEADERS
    }

    # --- тело запроса ---
    body = await request.body()

    # --- проксируем ---
    upstream = await client.request(
        method=request.method,
        url=url,
        headers={
            "Api-Key": KEITARO_API_KEY,
        } | fwd_headers,
        content=body,
    )

    # --- заголовки ответа (убираем hop-by-hop и то, что httpx сам разжал) ---
    resp_headers = {
        k: v
        for k, v in upstream.headers.items()
        if k.lower() not in HOP_BY_HOP
        and k.lower() not in ("content-encoding", "content-length")
    }

    resp_headers.pop("date", None)
    resp_headers.pop("server", None)
    if ALLOW_CORS is not None and len(ALLOW_CORS) > 0:
        resp_headers["Access-Control-Allow-Origin"] = ALLOW_CORS

    return Response(
        content=upstream.content,
        status_code=upstream.status_code,
        headers=resp_headers,
    )