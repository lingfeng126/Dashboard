from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers import dashboards, widgets

# Create tables on startup (fine for MVP; use Alembic for migrations later)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboards.router, prefix="/api")
app.include_router(widgets.router, prefix="/api")
