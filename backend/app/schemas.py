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


class WidgetCreate(BaseModel):
    name: str
    description: str = ""
    code: str = ""
    config_schema: dict[str, Any] = {}
    default_props: dict[str, Any] = {}


class WidgetUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    code: str | None = None
    config_schema: dict[str, Any] | None = None
    default_props: dict[str, Any] | None = None


class WidgetResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: str
    code: str
    config_schema: dict[str, Any]
    default_props: dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
