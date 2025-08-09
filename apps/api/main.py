from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database import engine
from models import Base
from routers import webhooks, metrics, runs, findings, policies, reports


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create database tables
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Sentinel QA API",
    description="AI Code Quality & Compliance Assistant API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
app.include_router(metrics.router, prefix="/metrics", tags=["metrics"])
app.include_router(runs.router, prefix="/runs", tags=["runs"])
app.include_router(findings.router, prefix="/findings", tags=["findings"])
app.include_router(policies.router, prefix="/policies", tags=["policies"])
app.include_router(reports.router, prefix="/reports", tags=["reports"])


@app.get("/")
async def root():
    return {"message": "Sentinel QA API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
