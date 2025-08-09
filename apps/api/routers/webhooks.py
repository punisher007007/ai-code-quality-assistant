from fastapi import APIRouter, Request, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
import hmac
import hashlib
import json

from ..database import get_db
from ..config import settings
from ..schemas import GitHubWebhookPayload
from ..celery_app import scan_pull_request

router = APIRouter()


def verify_github_signature(payload: bytes, signature: str) -> bool:
    """Verify GitHub webhook signature"""
    if not settings.github_webhook_secret:
        return True  # Skip verification if no secret configured
    
    expected_signature = hmac.new(
        settings.github_webhook_secret.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(f"sha256={expected_signature}", signature)


@router.post("/github")
async def github_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Handle GitHub webhook events"""
    # Get raw payload and signature
    payload = await request.body()
    signature = request.headers.get("X-Hub-Signature-256", "")
    
    # Verify signature
    if not verify_github_signature(payload, signature):
        raise HTTPException(status_code=401, detail="Invalid signature")
    
    # Parse payload
    try:
        data = json.loads(payload)
        webhook_payload = GitHubWebhookPayload(**data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid payload: {str(e)}")
    
    # Handle pull request events
    if webhook_payload.action in ["opened", "synchronize", "reopened"]:
        # Get or create repository
        from ..models import Repository
        repo = db.query(Repository).filter(
            Repository.external_id == str(webhook_payload.repository.id)
        ).first()
        
        if not repo:
            repo = Repository(
                external_id=str(webhook_payload.repository.id),
                name=webhook_payload.repository.full_name,
                default_branch=webhook_payload.repository.default_branch
            )
            db.add(repo)
            db.commit()
            db.refresh(repo)
        
        # Get policy for organization (default to Standard mode for now)
        from ..models import Policy
        org_name = webhook_payload.repository.full_name.split("/")[0]
        policy = db.query(Policy).filter(Policy.org_id == org_name).first()
        mode = policy.mode if policy else "Standard"
        
        # Enqueue scan task
        scan_pull_request.delay(
            repo_id=repo.id,
            repo_full_name=webhook_payload.repository.full_name,
            pr_number=webhook_payload.pull_request.number,
            head_sha=webhook_payload.pull_request.head["sha"],
            mode=mode
        )
        
        return {"status": "scan_queued", "repo_id": repo.id, "pr": webhook_payload.pull_request.number}
    
    return {"status": "ignored", "action": webhook_payload.action}
