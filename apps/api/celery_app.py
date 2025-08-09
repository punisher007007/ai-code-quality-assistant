from celery import Celery
from .config import settings

# Create Celery app
celery_app = Celery(
    "sentinel_qa",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["apps.worker.tasks"]
)

# Celery configuration
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
)

# Import tasks to register them
from apps.worker.tasks import scan_pull_request, apply_autofix
