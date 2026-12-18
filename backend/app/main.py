"""FastAPI application factory and entrypoint."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from .database import Database
from .seed import seed
from .routers import departments, employees, leave, recruitment, reviews, dashboard


def create_app(db_url: str | None = None):
    """Create a FastAPI app instance."""
    db = Database(db_url or os.getenv("DATABASE_URL"))

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # Create tables and seed data
        db.create_all()
        with db.session() as session:
            # Check if we need to seed
            from .models import Department
            if session.query(Department).count() == 0:
                seed(session)
        yield

    app = FastAPI(title="PeopleOS API", lifespan=lifespan)
    app.state.db = db

    # CORS
    cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Health check
    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    # Routers
    app.include_router(departments.router, prefix="/api", tags=["departments"])
    app.include_router(employees.router, prefix="/api", tags=["employees"])
    app.include_router(leave.router, prefix="/api", tags=["leave"])
    app.include_router(recruitment.router, prefix="/api", tags=["recruitment"])
    app.include_router(reviews.router, prefix="/api", tags=["reviews"])
    app.include_router(dashboard.router, prefix="/api", tags=["dashboard"])

    return app


# Module-level app for `uvicorn app.main:app`
app = create_app()