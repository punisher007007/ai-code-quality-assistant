from sqlalchemy import Column, Integer, BigInteger, String, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
from typing import Optional

Base = declarative_base()


class Repository(Base):
    __tablename__ = "repositories"
    
    id = Column(BigInteger, primary_key=True, index=True)
    provider = Column(String, nullable=False, default="github")
    external_id = Column(String, nullable=False)
    name = Column(String, nullable=False)
    default_branch = Column(String, nullable=False, default="main")
    installed_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    scan_runs = relationship("ScanRun", back_populates="repository")


class ScanRun(Base):
    __tablename__ = "scan_runs"
    
    id = Column(BigInteger, primary_key=True, index=True)
    repo_id = Column(BigInteger, ForeignKey("repositories.id"), nullable=False)
    pr_number = Column(Integer, nullable=False)
    commit_sha = Column(String, nullable=False)
    mode = Column(String, nullable=False, default="Standard")  # Standard, PCI, HIPAA
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    finished_at = Column(DateTime(timezone=True), nullable=True)
    status = Column(String, nullable=False, default="running")  # running, success, failed
    result = Column(String, nullable=True)  # pass, fail
    summary_risk = Column(Integer, default=0)
    high_count = Column(Integer, default=0)
    med_count = Column(Integer, default=0)
    low_count = Column(Integer, default=0)
    sarif_url = Column(String, nullable=True)
    
    # Relationships
    repository = relationship("Repository", back_populates="scan_runs")
    findings = relationship("Finding", back_populates="scan_run")


class Finding(Base):
    __tablename__ = "findings"
    
    id = Column(BigInteger, primary_key=True, index=True)
    run_id = Column(BigInteger, ForeignKey("scan_runs.id", ondelete="CASCADE"), nullable=False)
    tool = Column(String, nullable=False)
    rule_id = Column(String, nullable=True)
    file = Column(String, nullable=True)
    start_line = Column(Integer, nullable=True)
    end_line = Column(Integer, nullable=True)
    severity = Column(String, nullable=True)  # Low, Medium, High, Critical
    owasp_category = Column(String, nullable=True)
    message = Column(Text, nullable=True)
    sarif = Column(JSON, nullable=True)
    
    # Relationships
    scan_run = relationship("ScanRun", back_populates="findings")
    autofix_patches = relationship("AutofixPatch", back_populates="finding")


class Policy(Base):
    __tablename__ = "policies"
    
    id = Column(BigInteger, primary_key=True, index=True)
    org_id = Column(String, nullable=False)
    min_severity_to_fail = Column(String, nullable=False, default="High")
    require_formatting = Column(Boolean, default=True)
    allow_autofix = Column(Boolean, default=False)
    mode = Column(String, nullable=False, default="Standard")  # Standard, PCI, HIPAA
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AutofixPatch(Base):
    __tablename__ = "autofix_patches"
    
    id = Column(BigInteger, primary_key=True, index=True)
    finding_id = Column(BigInteger, ForeignKey("findings.id", ondelete="CASCADE"), nullable=False)
    unified_diff = Column(Text, nullable=False)
    applied = Column(Boolean, default=False)
    created_by_llm = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    finding = relationship("Finding", back_populates="autofix_patches")
