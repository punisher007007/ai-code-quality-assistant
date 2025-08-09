#!/usr/bin/env python3
"""
Seed script to populate the database with sample data for development and testing.
"""

import sys
import os
from datetime import datetime, timedelta
import random

# Add the parent directory to the path so we can import our modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Repository, ScanRun, Finding, Policy, AutofixPatch, Base
from config import settings

def create_sample_data():
    """Create sample data for development and testing."""
    
    # Create database engine and session
    engine = create_engine(settings.database_url)
    Base.metadata.create_all(bind=engine)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Clear existing data
        db.query(AutofixPatch).delete()
        db.query(Finding).delete()
        db.query(ScanRun).delete()
        db.query(Policy).delete()
        db.query(Repository).delete()
        db.commit()
        
        print("Creating sample repositories...")
        
        # Create sample repositories
        repositories = [
            Repository(
                provider="github",
                external_id="123456789",
                name="acme-corp/payment-service",
                default_branch="main",
                installed_at=datetime.utcnow() - timedelta(days=30)
            ),
            Repository(
                provider="github",
                external_id="987654321",
                name="acme-corp/user-api",
                default_branch="main",
                installed_at=datetime.utcnow() - timedelta(days=15)
            ),
            Repository(
                provider="github",
                external_id="456789123",
                name="acme-corp/frontend-app",
                default_branch="main",
                installed_at=datetime.utcnow() - timedelta(days=7)
            ),
        ]
        
        for repo in repositories:
            db.add(repo)
        db.commit()
        
        print("Creating sample policies...")
        
        # Create sample policies
        policies = [
            Policy(
                org_id="acme-corp",
                min_severity_to_fail="High",
                require_formatting=True,
                allow_autofix=False,
                mode="PCI",
                updated_at=datetime.utcnow() - timedelta(days=5)
            ),
            Policy(
                org_id="example-org",
                min_severity_to_fail="Medium",
                require_formatting=True,
                allow_autofix=True,
                mode="Standard",
                updated_at=datetime.utcnow() - timedelta(days=2)
            ),
        ]
        
        for policy in policies:
            db.add(policy)
        db.commit()
        
        print("Creating sample scan runs...")
        
        # Create sample scan runs
        scan_runs = []
        for i in range(15):
            repo = random.choice(repositories)
            start_time = datetime.utcnow() - timedelta(days=random.randint(0, 30))
            finish_time = start_time + timedelta(minutes=random.randint(2, 15))
            
            high_count = random.randint(0, 5)
            med_count = random.randint(0, 10)
            low_count = random.randint(0, 15)
            
            # Determine result based on counts
            result = "pass"
            if high_count > 2:
                result = "fail"
            elif high_count > 0 and random.random() > 0.7:
                result = "fail"
            
            scan_run = ScanRun(
                repo_id=repo.id,
                pr_number=random.randint(1, 200),
                commit_sha=f"{''.join(random.choices('abcdef0123456789', k=40))}",
                mode=random.choice(["Standard", "PCI", "HIPAA"]),
                started_at=start_time,
                finished_at=finish_time,
                status="success",
                result=result,
                summary_risk=high_count * 3 + med_count * 2 + low_count,
                high_count=high_count,
                med_count=med_count,
                low_count=low_count,
                sarif_url=f"https://storage.example.com/sarif/{repo.name.replace('/', '-')}-{i}.sarif"
            )
            scan_runs.append(scan_run)
            db.add(scan_run)
        
        db.commit()
        
        print("Creating sample findings...")
        
        # Sample finding templates
        finding_templates = [
            {
                "tool": "semgrep",
                "rule_id": "python.lang.security.audit.dangerous-subprocess-use",
                "severity": "High",
                "owasp_category": "A03:2021 - Injection",
                "message": "Dangerous use of subprocess with user input",
                "files": ["src/main.py", "app/utils.py", "services/processor.py"]
            },
            {
                "tool": "bandit",
                "rule_id": "B602",
                "severity": "Medium",
                "owasp_category": "A06:2021 - Vulnerable Components",
                "message": "subprocess call with shell=True identified",
                "files": ["src/utils.py", "lib/helpers.py", "scripts/deploy.py"]
            },
            {
                "tool": "gitleaks",
                "rule_id": "generic-api-key",
                "severity": "Critical",
                "owasp_category": "A07:2021 - Identification and Authentication Failures",
                "message": "Generic API Key detected",
                "files": ["config/settings.py", ".env.example", "docker-compose.yml"]
            },
            {
                "tool": "eslint",
                "rule_id": "security/detect-eval-with-expression",
                "severity": "High",
                "owasp_category": "A03:2021 - Injection",
                "message": "eval() with user input detected",
                "files": ["src/components/Form.tsx", "utils/parser.js", "lib/evaluator.ts"]
            },
            {
                "tool": "trivy",
                "rule_id": "CVE-2023-1234",
                "severity": "High",
                "owasp_category": "A06:2021 - Vulnerable Components",
                "message": "Vulnerable dependency: requests < 2.31.0",
                "files": ["requirements.txt", "package.json", "Dockerfile"]
            },
            {
                "tool": "checkov",
                "rule_id": "CKV_AWS_20",
                "severity": "Medium",
                "owasp_category": "A02:2021 - Cryptographic Failures",
                "message": "S3 Bucket has an ACL defined which allows public access",
                "files": ["infrastructure/main.tf", "terraform/storage.tf", "aws/s3.tf"]
            },
        ]
        
        # Create findings for each scan run
        findings = []
        for scan_run in scan_runs:
            num_findings = scan_run.high_count + scan_run.med_count + scan_run.low_count
            
            for _ in range(num_findings):
                template = random.choice(finding_templates)
                file_path = random.choice(template["files"])
                start_line = random.randint(1, 200)
                
                finding = Finding(
                    run_id=scan_run.id,
                    tool=template["tool"],
                    rule_id=template["rule_id"],
                    file=file_path,
                    start_line=start_line,
                    end_line=start_line + random.randint(0, 3),
                    severity=template["severity"],
                    owasp_category=template["owasp_category"],
                    message=template["message"],
                    sarif={
                        "level": "error" if template["severity"] in ["High", "Critical"] else "warning",
                        "ruleId": template["rule_id"],
                        "message": {"text": template["message"]}
                    }
                )
                findings.append(finding)
                db.add(finding)
        
        db.commit()
        
        print("Creating sample autofix patches...")
        
        # Create some autofix patches for random findings
        sample_findings = random.sample(findings, min(10, len(findings)))
        for finding in sample_findings:
            patch = AutofixPatch(
                finding_id=finding.id,
                unified_diff=f"""--- a/{finding.file}
+++ b/{finding.file}
@@ -{finding.start_line},1 +{finding.start_line},1 @@
-# TODO: Fix security issue: {finding.message}
+# FIXED: Applied security patch for {finding.rule_id}
""",
                applied=random.choice([True, False]),
                created_by_llm=True,
                created_at=datetime.utcnow() - timedelta(hours=random.randint(1, 48))
            )
            db.add(patch)
        
        db.commit()
        
        print(f"✅ Successfully created sample data:")
        print(f"   - {len(repositories)} repositories")
        print(f"   - {len(policies)} policies")
        print(f"   - {len(scan_runs)} scan runs")
        print(f"   - {len(findings)} findings")
        print(f"   - {len(sample_findings)} autofix patches")
        
    except Exception as e:
        print(f"❌ Error creating sample data: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("🌱 Seeding database with sample data...")
    create_sample_data()
    print("🎉 Database seeding completed!")
