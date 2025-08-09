from celery import Celery
import os
import tempfile
import subprocess
import json
from datetime import datetime
from typing import Dict, List, Any
import git
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://postgres:postgres@localhost:5432/sentinel_qa")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Import models
import sys
sys.path.append('/Users/rohithkanchanapalli/CascadeProjects/ai-code-qa/apps/api')
from models import ScanRun, Finding, Repository, AutofixPatch

# Celery app
celery_app = Celery(
    "sentinel_qa_worker",
    broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    backend=os.getenv("REDIS_URL", "redis://localhost:6379/0")
)


@celery_app.task(bind=True)
def scan_pull_request(self, repo_id: int, repo_full_name: str, pr_number: int, head_sha: str, mode: str):
    """Scan a pull request for security issues"""
    
    db = SessionLocal()
    try:
        # Create scan run record
        scan_run = ScanRun(
            repo_id=repo_id,
            pr_number=pr_number,
            commit_sha=head_sha,
            mode=mode,
            status="running"
        )
        db.add(scan_run)
        db.commit()
        db.refresh(scan_run)
        
        # Update task status
        self.update_state(state="PROGRESS", meta={"scan_run_id": scan_run.id, "status": "cloning"})
        
        # Create temporary workspace
        with tempfile.TemporaryDirectory() as temp_dir:
            repo_path = os.path.join(temp_dir, "repo")
            
            # Clone repository (shallow clone for speed)
            try:
                repo_url = f"https://github.com/{repo_full_name}.git"
                repo = git.Repo.clone_from(repo_url, repo_path, depth=1, branch=head_sha)
                
                # Update task status
                self.update_state(state="PROGRESS", meta={"scan_run_id": scan_run.id, "status": "scanning"})
                
                # Run security scanners
                findings = run_security_scanners(repo_path, mode)
                
                # Process findings and update database
                high_count = 0
                med_count = 0
                low_count = 0
                
                for finding_data in findings:
                    finding = Finding(
                        run_id=scan_run.id,
                        tool=finding_data["tool"],
                        rule_id=finding_data.get("rule_id"),
                        file=finding_data.get("file"),
                        start_line=finding_data.get("start_line"),
                        end_line=finding_data.get("end_line"),
                        severity=finding_data.get("severity"),
                        owasp_category=finding_data.get("owasp_category"),
                        message=finding_data.get("message"),
                        sarif=finding_data.get("sarif")
                    )
                    db.add(finding)
                    
                    # Count by severity
                    if finding_data.get("severity") == "High":
                        high_count += 1
                    elif finding_data.get("severity") == "Medium":
                        med_count += 1
                    elif finding_data.get("severity") == "Low":
                        low_count += 1
                
                # Determine scan result based on policy
                result = determine_scan_result(high_count, med_count, low_count, mode)
                
                # Update scan run
                scan_run.finished_at = datetime.utcnow()
                scan_run.status = "success"
                scan_run.result = result
                scan_run.high_count = high_count
                scan_run.med_count = med_count
                scan_run.low_count = low_count
                scan_run.summary_risk = high_count * 3 + med_count * 2 + low_count
                
                db.commit()
                
                # Post GitHub status check and comment (stubbed for now)
                post_github_status(repo_full_name, head_sha, result, scan_run.id)
                
                return {
                    "status": "completed",
                    "scan_run_id": scan_run.id,
                    "result": result,
                    "findings_count": len(findings)
                }
                
            except Exception as e:
                # Update scan run as failed
                scan_run.finished_at = datetime.utcnow()
                scan_run.status = "failed"
                db.commit()
                raise e
                
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()


@celery_app.task(bind=True)
def apply_autofix(self, finding_id: int):
    """Apply an autofix for a specific finding"""
    
    db = SessionLocal()
    try:
        # Get finding
        finding = db.query(Finding).filter(Finding.id == finding_id).first()
        if not finding:
            raise ValueError(f"Finding {finding_id} not found")
        
        # Update task status
        self.update_state(state="PROGRESS", meta={"finding_id": finding_id, "status": "generating_patch"})
        
        # Generate autofix patch (stubbed - would use LLM in production)
        patch_content = generate_autofix_patch(finding)
        
        # Create autofix patch record
        patch = AutofixPatch(
            finding_id=finding_id,
            unified_diff=patch_content,
            applied=False,  # Not actually applied in this stub
            created_by_llm=True
        )
        db.add(patch)
        db.commit()
        
        return {
            "status": "completed",
            "patch_id": patch.id,
            "message": "Autofix patch generated (not applied - stub implementation)"
        }
        
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()


def run_security_scanners(repo_path: str, mode: str) -> List[Dict[str, Any]]:
    """Run security scanners and return findings"""
    
    findings = []
    
    # Mock findings for development
    mock_findings = [
        {
            "tool": "semgrep",
            "rule_id": "python.lang.security.audit.dangerous-subprocess-use",
            "file": "src/main.py",
            "start_line": 42,
            "end_line": 42,
            "severity": "High",
            "owasp_category": "A03:2021 - Injection",
            "message": "Dangerous use of subprocess with user input",
            "sarif": {"level": "error", "ruleId": "python.lang.security.audit.dangerous-subprocess-use"}
        },
        {
            "tool": "bandit",
            "rule_id": "B602",
            "file": "src/utils.py",
            "start_line": 15,
            "end_line": 15,
            "severity": "Medium",
            "owasp_category": "A06:2021 - Vulnerable Components",
            "message": "subprocess call with shell=True identified",
            "sarif": {"level": "warning", "ruleId": "B602"}
        },
        {
            "tool": "gitleaks",
            "rule_id": "generic-api-key",
            "file": "config/settings.py",
            "start_line": 8,
            "end_line": 8,
            "severity": "Critical",
            "owasp_category": "A07:2021 - Identification and Authentication Failures",
            "message": "Generic API Key detected",
            "sarif": {"level": "error", "ruleId": "generic-api-key"}
        }
    ]
    
    # Add more findings for PCI/HIPAA modes
    if mode == "PCI":
        mock_findings.extend([
            {
                "tool": "checkov",
                "rule_id": "CKV_AWS_20",
                "file": "infrastructure/main.tf",
                "start_line": 25,
                "end_line": 30,
                "severity": "High",
                "owasp_category": "A02:2021 - Cryptographic Failures",
                "message": "S3 Bucket has an ACL defined which allows public access",
                "sarif": {"level": "error", "ruleId": "CKV_AWS_20"}
            }
        ])
    
    if mode == "HIPAA":
        mock_findings.extend([
            {
                "tool": "trivy",
                "rule_id": "CVE-2023-1234",
                "file": "requirements.txt",
                "start_line": 12,
                "end_line": 12,
                "severity": "High",
                "owasp_category": "A06:2021 - Vulnerable Components",
                "message": "Vulnerable dependency: requests < 2.31.0",
                "sarif": {"level": "error", "ruleId": "CVE-2023-1234"}
            }
        ])
    
    return mock_findings


def determine_scan_result(high_count: int, med_count: int, low_count: int, mode: str) -> str:
    """Determine if scan passes or fails based on findings and mode"""
    
    # Default thresholds
    if mode == "PCI":
        # Stricter for PCI compliance
        if high_count > 0:
            return "fail"
    elif mode == "HIPAA":
        # Strictest for HIPAA compliance
        if high_count > 0 or med_count > 2:
            return "fail"
    else:
        # Standard mode
        if high_count > 2:
            return "fail"
    
    return "pass"


def generate_autofix_patch(finding) -> str:
    """Generate an autofix patch for a finding (stubbed)"""
    
    # This would use an LLM in production
    return f"""--- a/{finding.file}
+++ b/{finding.file}
@@ -{finding.start_line},1 +{finding.start_line},1 @@
-# TODO: Fix security issue: {finding.message}
+# FIXED: Applied security patch for {finding.rule_id}
"""


def post_github_status(repo_full_name: str, commit_sha: str, result: str, scan_run_id: int):
    """Post GitHub status check and PR comment (stubbed)"""
    
    # This would use GitHub API in production
    print(f"GitHub Status: {repo_full_name}@{commit_sha} - {result} (scan_run: {scan_run_id})")
    
    # Would post:
    # 1. Check run status (queued -> in_progress -> completed)
    # 2. PR comment with findings summary
    # 3. Status check (success/failure)
    pass
