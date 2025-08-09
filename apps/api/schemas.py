from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class SeverityLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class ComplianceMode(str, Enum):
    STANDARD = "Standard"
    PCI = "PCI"
    HIPAA = "HIPAA"


class ScanStatus(str, Enum):
    RUNNING = "running"
    SUCCESS = "success"
    FAILED = "failed"


class ScanResult(str, Enum):
    PASS = "pass"
    FAIL = "fail"


# Repository schemas
class RepositoryBase(BaseModel):
    provider: str = "github"
    external_id: str
    name: str
    default_branch: str = "main"


class RepositoryCreate(RepositoryBase):
    pass


class Repository(RepositoryBase):
    id: int
    installed_at: datetime

    class Config:
        from_attributes = True


# Scan Run schemas
class ScanRunBase(BaseModel):
    repo_id: int
    pr_number: int
    commit_sha: str
    mode: ComplianceMode = ComplianceMode.STANDARD


class ScanRunCreate(ScanRunBase):
    pass


class ScanRun(ScanRunBase):
    id: int
    started_at: datetime
    finished_at: Optional[datetime] = None
    status: ScanStatus = ScanStatus.RUNNING
    result: Optional[ScanResult] = None
    summary_risk: int = 0
    high_count: int = 0
    med_count: int = 0
    low_count: int = 0
    sarif_url: Optional[str] = None

    class Config:
        from_attributes = True


# Finding schemas
class FindingBase(BaseModel):
    run_id: int
    tool: str
    rule_id: Optional[str] = None
    file: Optional[str] = None
    start_line: Optional[int] = None
    end_line: Optional[int] = None
    severity: Optional[SeverityLevel] = None
    owasp_category: Optional[str] = None
    message: Optional[str] = None
    sarif: Optional[Dict[str, Any]] = None


class FindingCreate(FindingBase):
    pass


class Finding(FindingBase):
    id: int
    has_patch: bool = False

    class Config:
        from_attributes = True


# Policy schemas
class PolicyBase(BaseModel):
    org_id: str
    min_severity_to_fail: SeverityLevel = SeverityLevel.HIGH
    require_formatting: bool = True
    allow_autofix: bool = False
    mode: ComplianceMode = ComplianceMode.STANDARD


class PolicyCreate(PolicyBase):
    pass


class PolicyUpdate(PolicyBase):
    pass


class Policy(PolicyBase):
    id: int
    updated_at: datetime

    class Config:
        from_attributes = True


# Autofix schemas
class AutofixPatchBase(BaseModel):
    finding_id: int
    unified_diff: str
    applied: bool = False
    created_by_llm: bool = False


class AutofixPatchCreate(AutofixPatchBase):
    pass


class AutofixPatch(AutofixPatchBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Response schemas
class OverviewMetrics(BaseModel):
    prs_scanned_7d: int
    high_findings_7d: int
    mean_time_to_fix_minutes: int
    compliance_mode_coverage: Dict[str, int]
    latest_runs: List[Dict[str, Any]]


class ScanRunSummary(BaseModel):
    id: int
    repo: str
    pr: int
    commit: str
    mode: str
    started: str
    duration: str
    result: str
    high: int
    med: int
    low: int


class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
    total_pages: int


# GitHub webhook schemas
class GitHubPullRequest(BaseModel):
    number: int
    head: Dict[str, Any]
    base: Dict[str, Any]


class GitHubRepository(BaseModel):
    id: int
    name: str
    full_name: str
    default_branch: str


class GitHubWebhookPayload(BaseModel):
    action: str
    pull_request: GitHubPullRequest
    repository: GitHubRepository
