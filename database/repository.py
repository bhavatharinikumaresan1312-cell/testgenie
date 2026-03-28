"""
Thin repository layer — all raw DB access lives here, not in routes.
"""
import json
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from .models import ApiTest, ProjectFile, TestHistory, User, UserActivity


# ── Users ─────────────────────────────────────────────────────

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()


def create_user(db: Session, user: User) -> User:
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# ── Test history ──────────────────────────────────────────────

def save_test_history(
    db: Session,
    user_id: str,
    input_type: str,
    language: str,
    input_content: str,
    output_result: dict,
    test_count: int,
) -> TestHistory:
    entry = TestHistory(
        user_id=user_id,
        input_type=input_type,
        language=language,
        input_content=input_content[:10_000],          # guard against huge payloads
        output_result=json.dumps(output_result),
        test_count=test_count,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def get_user_history(db: Session, user_id: str, limit: int = 50) -> list[TestHistory]:
    return (
        db.query(TestHistory)
        .filter(TestHistory.user_id == user_id)
        .order_by(TestHistory.created_at.desc())
        .limit(limit)
        .all()
    )


# ── Project files ─────────────────────────────────────────────

def save_project_file(
    db: Session,
    user_id: str,
    project_name: str,
    file_name: str,
    file_path: str,
    extension: str,
    content: str,
    line_count: int,
) -> ProjectFile:
    pf = ProjectFile(
        user_id=user_id,
        project_name=project_name,
        file_name=file_name,
        file_path=file_path,
        extension=extension,
        content=content,
        line_count=line_count,
    )
    db.add(pf)
    db.commit()
    db.refresh(pf)
    return pf


def get_project_files(db: Session, user_id: str) -> list[ProjectFile]:
    return db.query(ProjectFile).filter(ProjectFile.user_id == user_id).all()


# ── API tests ─────────────────────────────────────────────────

def save_api_test(
    db: Session,
    user_id: str,
    endpoint: str,
    method: str,
    request_body: dict,
    headers: dict,
    response_body: dict,
    test_result: dict,
    language: str,
) -> ApiTest:
    at = ApiTest(
        user_id=user_id,
        endpoint=endpoint,
        method=method,
        request_body=request_body,
        headers=headers,
        response_body=response_body,
        test_result=json.dumps(test_result),
        language=language,
    )
    db.add(at)
    db.commit()
    db.refresh(at)
    return at


# ── User activity ─────────────────────────────────────────────

def log_activity(
    db: Session,
    user_id: str,
    action: str,
    metadata: Optional[dict] = None,
    ip_address: Optional[str] = None,
) -> None:
    db.add(UserActivity(
        user_id=user_id,
        action=action,
        metadata=metadata,
        ip_address=ip_address,
    ))
    db.commit()
