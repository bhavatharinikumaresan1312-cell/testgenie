import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from dotenv import load_dotenv

load_dotenv()

def _build_url() -> str:
    host     = os.getenv("DB_HOST",     "localhost")
    port     = os.getenv("DB_PORT",     "3306")
    user     = os.getenv("DB_USER")
    password = os.getenv("DB_PASSWORD")
    name     = os.getenv("DB_NAME",     "testgenie")

    if not user or not password:
        raise RuntimeError("DB_USER and DB_PASSWORD must be set in the environment.")

    return f"mysql+mysqlconnector://{user}:{password}@{host}:{port}/{name}?charset=utf8mb4"


engine = create_engine(
    _build_url(),
    pool_pre_ping=True,   # drop stale connections automatically
    pool_size=10,
    max_overflow=20,
    echo=False,           # set True to log all SQL during development
)

SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency — yields a DB session and closes it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
