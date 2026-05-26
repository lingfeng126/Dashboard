import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Widget
from app.schemas import WidgetCreate, WidgetUpdate, WidgetResponse

router = APIRouter(prefix="/widgets", tags=["widgets"])


@router.get("", response_model=list[WidgetResponse])
def list_widgets(db: Session = Depends(get_db)):
    return db.query(Widget).order_by(Widget.created_at).all()


@router.post("", response_model=WidgetResponse, status_code=201)
def create_widget(body: WidgetCreate, db: Session = Depends(get_db)):
    row = Widget(**body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/{widget_id}", response_model=WidgetResponse)
def get_widget(widget_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.get(Widget, widget_id)
    if not row:
        raise HTTPException(status_code=404, detail="Widget not found")
    return row


@router.put("/{widget_id}", response_model=WidgetResponse)
def update_widget(
    widget_id: uuid.UUID, body: WidgetUpdate, db: Session = Depends(get_db)
):
    row = db.get(Widget, widget_id)
    if not row:
        raise HTTPException(status_code=404, detail="Widget not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/{widget_id}", status_code=204)
def delete_widget(widget_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.get(Widget, widget_id)
    if not row:
        raise HTTPException(status_code=404, detail="Widget not found")
    db.delete(row)
    db.commit()
