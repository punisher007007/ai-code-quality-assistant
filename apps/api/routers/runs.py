from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import Optional
from datetime import datetime

from ..database import get_db
from ..models import ScanRun, Repository, Finding
from ..schemas import ScanRun as ScanRunSchema, PaginatedResponse

router = APIRouter()


@router.get("", response_model=PaginatedResponse)
async def get_scan_runs(
    repo_id: Optional[int] = Query(None),
    mode: Optional[str] = Query(None),
    result: Optional[str] = Query(None),
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get paginated scan runs with filters"""
    
    query = db.query(ScanRun).join(Repository)
    
    # Apply filters
    if repo_id:
        query = query.filter(ScanRun.repo_id == repo_id)
    if mode:
        query = query.filter(ScanRun.mode == mode)
    if result:
        query = query.filter(ScanRun.result == result)
    if date_from:
        query = query.filter(ScanRun.started_at >= date_from)
    if date_to:
        query = query.filter(ScanRun.started_at <= date_to)
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    runs = query.order_by(ScanRun.started_at.desc()).offset(offset).limit(page_size).all()
    
    # Convert to response format
    items = []
    for run in runs:
        duration = "00:00"
        if run.finished_at and run.started_at:
            delta = run.finished_at - run.started_at
            hours, remainder = divmod(delta.total_seconds(), 3600)
            minutes, _ = divmod(remainder, 60)
            duration = f"{int(hours):02d}:{int(minutes):02d}"
        
        items.append({
            "id": run.id,
            "repo": run.repository.name,
            "pr": run.pr_number,
            "commit": run.commit_sha[:7],
            "mode": run.mode,
            "started": run.started_at.isoformat(),
            "duration": duration,
            "result": run.result or "running",
            "high": run.high_count,
            "med": run.med_count,
            "low": run.low_count,
            "status": run.status
        })
    
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{run_id}")
async def get_scan_run_details(
    run_id: int,
    db: Session = Depends(get_db)
):
    """Get detailed information about a specific scan run"""
    
    run = db.query(ScanRun).join(Repository).filter(ScanRun.id == run_id).first()
    if not run:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Scan run not found")
    
    # Get findings summary
    findings = db.query(Finding).filter(Finding.run_id == run_id).all()
    
    # Group findings by tool and severity
    findings_by_tool = {}
    owasp_categories = set()
    
    for finding in findings:
        if finding.tool not in findings_by_tool:
            findings_by_tool[finding.tool] = {"High": 0, "Medium": 0, "Low": 0, "Critical": 0}
        
        if finding.severity:
            findings_by_tool[finding.tool][finding.severity] += 1
        
        if finding.owasp_category:
            owasp_categories.add(finding.owasp_category)
    
    # Calculate duration
    duration = "00:00"
    if run.finished_at and run.started_at:
        delta = run.finished_at - run.started_at
        hours, remainder = divmod(delta.total_seconds(), 3600)
        minutes, _ = divmod(remainder, 60)
        duration = f"{int(hours):02d}:{int(minutes):02d}"
    
    return {
        "id": run.id,
        "repo": run.repository.name,
        "pr_number": run.pr_number,
        "commit_sha": run.commit_sha,
        "mode": run.mode,
        "started_at": run.started_at.isoformat(),
        "finished_at": run.finished_at.isoformat() if run.finished_at else None,
        "duration": duration,
        "status": run.status,
        "result": run.result,
        "summary_risk": run.summary_risk,
        "counts": {
            "high": run.high_count,
            "medium": run.med_count,
            "low": run.low_count,
            "critical": 0  # Add if needed
        },
        "findings_by_tool": findings_by_tool,
        "owasp_categories": list(owasp_categories),
        "sarif_url": run.sarif_url
    }
