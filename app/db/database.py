import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL environment variable is not set. "
        "Add it to your .env file, e.g.:\n"
        "  DATABASE_URL=mysql+pymysql://root:password@localhost:3306/sragent"
    )

if not DATABASE_URL.startswith("mysql"):
    raise RuntimeError(
        f"Only MySQL is supported. Got: {DATABASE_URL!r}. "
        "Use a mysql+pymysql:// connection string."
    )

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    from app.db.models import ChatSession, ChatMessage, ResearchJob  # noqa: F401

    Base.metadata.create_all(bind=engine)
