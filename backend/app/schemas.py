import uuid
from datetime import datetime
from typing import Any
from pydantic import BaseModel


class DashboardCreate(BaseModel):
    name: str
    schema_json: dict[str, Any]


class DashboardUpdate(BaseModel):
    schema_json: dict[str, Any]


class DashboardResponse(BaseModel):
    id: uuid.UUID
    name: str
    schema_json: dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
