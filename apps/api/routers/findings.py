from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import Optional

from ..database import get_db
from ..models import Finding, ScanRun, Repository, AutofixPatch
from ..schemas import Finding as FindingSchema, PaginatedResponse
from ..celery_app import apply_autofix

router = APIRouter()


@router.get("", response_model=PaginatedResponse)
async def get_findings(
    repo_id: Optional[int] = Query(None),
    tool: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    owasp: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Get paginated findings with filters"""
    
    query = db.query(Finding).join(ScanRun).join(Repository)
    
    # Apply filters
    if repo_id:
        query = query.filter(ScanRun.repo_id == repo_id)
    if tool:
        query = query.filter(Finding.tool == tool)
    if severity:
        query = query.filter(Finding.severity == severity)
    if owasp:
        query = query.filter(Finding.owasp_category == owasp)
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    offset = (page - 1) * page_size
    findings = query.order_by(Finding.id.desc()).offset(offset).limit(page_size).all()
    
    # Convert to response format
    items = []
    for finding in findings:
        # Check if finding has autofix patch
        has_patch = db.query(AutofixPatch).filter(
            AutofixPatch.finding_id == finding.id
        ).first() is not None
        
        # Create code preview (first 3 lines of context)
        code_preview = ""
        if finding.file and finding.start_line:
            code_preview = f"Line {finding.start_line}: {finding.message[:100]}..."
        
        items.append({
            "id": finding.id,
            "tool": finding.tool,
            "rule_id": finding.rule_id,
            "file": finding.file,
            "start_line": finding.start_line,
            "end_line": finding.end_line,
            "severity": finding.severity,
            "owasp_category": finding.owasp_category,
            "message": finding.message,
            "code_preview": code_preview,
            "has_patch": has_patch,
            "repo_name": finding.scan_run.repository.name,
            "pr_number": finding.scan_run.pr_number
        })
    
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{finding_id}")
async def get_finding_details(
    finding_id: int,
    db: Session = Depends(get_db)
):
    """Get detailed information about a specific finding"""
    
    finding = db.query(Finding).join(ScanRun).join(Repository).filter(
        Finding.id == finding_id
    ).first()
    
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")
    
    # Get autofix patches
    patches = db.query(AutofixPatch).filter(
        AutofixPatch.finding_id == finding_id
    ).all()
    
    return {
        "id": finding.id,
        "tool": finding.tool,
        "rule_id": finding.rule_id,
        "file": finding.file,
        "start_line": finding.start_line,
        "end_line": finding.end_line,
        "severity": finding.severity,
        "owasp_category": finding.owasp_category,
        "message": finding.message,
        "sarif": finding.sarif,
        "repo_name": finding.scan_run.repository.name,
        "pr_number": finding.scan_run.pr_number,
        "commit_sha": finding.scan_run.commit_sha,
        "patches": [
            {
                "id": patch.id,
                "unified_diff": patch.unified_diff,
                "applied": patch.applied,
                "created_by_llm": patch.created_by_llm,
                "created_at": patch.created_at.isoformat()
            }
            for patch in patches
        ]
    }


@router.post("/{finding_id}/autofix")
async def request_autofix(
    finding_id: int,
    db: Session = Depends(get_db)
):
    """Request an autofix for a specific finding"""
    
    finding = db.query(Finding).filter(Finding.id == finding_id).first()
    if not finding:
        raise HTTPException(status_code=404, detail="Finding not found")
    
    # Check if autofix is already in progress or exists
    existing_patch = db.query(AutofixPatch).filter(
        AutofixPatch.finding_id == finding_id
    ).first()
    
    if existing_patch:
        return {
            "status": "exists",
            "message": "Autofix patch already exists",
            "patch_id": existing_patch.id
        }
    
    # Enqueue autofix task
    task = apply_autofix.delay(finding_id)
    
    return {
        "status": "queued",
        "message": "Autofix task queued",
        "task_id": task.id
    }
