from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import Optional

from ..database import get_db
from ..models import ScanRun, Finding, Repository
from ..schemas import OverviewMetrics

router = APIRouter()


@router.get("/overview", response_model=OverviewMetrics)
async def get_overview_metrics(
    org_id: Optional[str] = Query(None, description="Organization ID"),
    db: Session = Depends(get_db)
):
    """Get overview metrics for the dashboard"""
    
    # Calculate date range (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    
    # Get PRs scanned in last 7 days
    prs_scanned_query = db.query(func.count(ScanRun.id.distinct())).filter(
        ScanRun.started_at >= seven_days_ago
    )
    prs_scanned_7d = prs_scanned_query.scalar() or 0
    
    # Get high severity findings in last 7 days
    high_findings_query = db.query(func.count(Finding.id)).join(ScanRun).filter(
        and_(
            ScanRun.started_at >= seven_days_ago,
            Finding.severity == "High"
        )
    )
    high_findings_7d = high_findings_query.scalar() or 0
    
    # Calculate mean time to fix (mock calculation for now)
    mean_time_to_fix_minutes = 840  # 14 hours average
    
    # Get compliance mode coverage (mock data)
    total_runs = db.query(func.count(ScanRun.id)).scalar() or 1
    standard_runs = db.query(func.count(ScanRun.id)).filter(ScanRun.mode == "Standard").scalar() or 0
    pci_runs = db.query(func.count(ScanRun.id)).filter(ScanRun.mode == "PCI").scalar() or 0
    hipaa_runs = db.query(func.count(ScanRun.id)).filter(ScanRun.mode == "HIPAA").scalar() or 0
    
    compliance_mode_coverage = {
        "standard": int((standard_runs / total_runs) * 100),
        "pci": int((pci_runs / total_runs) * 100),
        "hipaa": int((hipaa_runs / total_runs) * 100)
    }
    
    # Get latest scan runs
    latest_runs_query = db.query(ScanRun).join(Repository).order_by(
        ScanRun.started_at.desc()
    ).limit(10)
    
    latest_runs = []
    for run in latest_runs_query:
        duration = "00:00"
        if run.finished_at and run.started_at:
            delta = run.finished_at - run.started_at
            hours, remainder = divmod(delta.total_seconds(), 3600)
            minutes, _ = divmod(remainder, 60)
            duration = f"{int(hours):02d}:{int(minutes):02d}"
        
        latest_runs.append({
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
            "low": run.low_count
        })
    
    return OverviewMetrics(
        prs_scanned_7d=prs_scanned_7d,
        high_findings_7d=high_findings_7d,
        mean_time_to_fix_minutes=mean_time_to_fix_minutes,
        compliance_mode_coverage=compliance_mode_coverage,
        latest_runs=latest_runs
    )
