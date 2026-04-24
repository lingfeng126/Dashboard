import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Dashboard
from app.schemas import DashboardCreate, DashboardUpdate, DashboardResponse

router = APIRouter(prefix="/dashboards", tags=["dashboards"])


@router.get("/{dashboard_id}", response_model=DashboardResponse)
def get_dashboard(dashboard_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.get(Dashboard, dashboard_id)
    if not row:
        raise HTTPException(status_code=404, detail="Dashboard not found")
    return row


@router.post("", response_model=DashboardResponse, status_code=201)
def create_dashboard(body: DashboardCreate, db: Session = Depends(get_db)):
    row = Dashboard(name=body.name, schema_json=body.schema_json)
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.put("/{dashboard_id}", response_model=DashboardResponse)
def update_dashboard(
    dashboard_id: uuid.UUID, body: DashboardUpdate, db: Session = Depends(get_db)
):
    row = db.get(Dashboard, dashboard_id)
    if not row:
        raise HTTPException(status_code=404, detail="Dashboard not found")
    row.schema_json = body.schema_json
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return row
