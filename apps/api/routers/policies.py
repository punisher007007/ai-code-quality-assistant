from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from ..database import get_db
from ..models import Policy
from ..schemas import Policy as PolicySchema, PolicyCreate, PolicyUpdate

router = APIRouter()


@router.get("", response_model=list[PolicySchema])
async def get_policies(
    org_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get policies, optionally filtered by organization"""
    
    query = db.query(Policy)
    if org_id:
        query = query.filter(Policy.org_id == org_id)
    
    policies = query.all()
    return policies


@router.get("/{org_id}", response_model=PolicySchema)
async def get_policy(
    org_id: str,
    db: Session = Depends(get_db)
):
    """Get policy for a specific organization"""
    
    policy = db.query(Policy).filter(Policy.org_id == org_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    
    return policy


@router.post("", response_model=PolicySchema)
async def create_or_update_policy(
    policy_data: PolicyCreate,
    db: Session = Depends(get_db)
):
    """Create or update a policy for an organization"""
    
    # Check if policy already exists
    existing_policy = db.query(Policy).filter(
        Policy.org_id == policy_data.org_id
    ).first()
    
    if existing_policy:
        # Update existing policy
        for field, value in policy_data.dict().items():
            setattr(existing_policy, field, value)
        
        db.commit()
        db.refresh(existing_policy)
        return existing_policy
    else:
        # Create new policy
        policy = Policy(**policy_data.dict())
        db.add(policy)
        db.commit()
        db.refresh(policy)
        return policy


@router.put("/{org_id}", response_model=PolicySchema)
async def update_policy(
    org_id: str,
    policy_data: PolicyUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing policy"""
    
    policy = db.query(Policy).filter(Policy.org_id == org_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    
    # Update policy fields
    for field, value in policy_data.dict(exclude_unset=True).items():
        setattr(policy, field, value)
    
    db.commit()
    db.refresh(policy)
    return policy


@router.delete("/{org_id}")
async def delete_policy(
    org_id: str,
    db: Session = Depends(get_db)
):
    """Delete a policy"""
    
    policy = db.query(Policy).filter(Policy.org_id == org_id).first()
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    
    db.delete(policy)
    db.commit()
    
    return {"message": "Policy deleted successfully"}
