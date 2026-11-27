
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.news import router as news_router
from routers.events import router as events_router
from routers.resources import router as resources_router
from routers.gallery import router as gallery_router
from routers.contact import router as contact_router

app = FastAPI(
    title="Manaj Mandal API",
    description="Backend API for the Manaj Mandal website",
    version="1.0.0",
)

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
if "*" in cors_origins:
    raise ValueError("CORS_ORIGINS must contain explicit origins, not '*'.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(news_router)
app.include_router(events_router)
app.include_router(resources_router)
app.include_router(gallery_router)
app.include_router(contact_router)

@app.get("/")
async def root():
    return {
        "message": "Manaj Mandal API is running",
        "status": "success"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Manaj Mandal API"
    }
