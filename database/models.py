import uuid
from datetime import datetime
from sqlalchemy import (
    BigInteger, Column, DateTime, Enum, ForeignKey,
    Index, Integer, JSON, String, Text, SmallInteger
)
from sqlalchemy.orm import relationship
from .db import Base


def _uuid() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id         = Column(String(36),  primary_key=True, default=_uuid)
    name       = Column(String(120), nullable=False)
    email      = Column(String(255), nullable=False, unique=True)
    password   = Column(String(255), nullable=True)
    provider   = Column(Enum("local", "google"), nullable=False, default="local")
    avatar     = Column(String(500), nullable=True)
    is_active  = Column(Integer,     nullable=False, default=1)
    created_at = Column(DateTime,    nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime,    nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    history    = relationship("TestHistory",   back_populates="user", cascade="all, delete-orphan")
    files      = relationship("ProjectFile",   back_populates="user", cascade="all, delete-orphan")
    api_tests  = relationship("ApiTest",       back_populates="user", cascade="all, delete-orphan")
    activity   = relationship("UserActivity",  back_populates="user", cascade="all, delete-orphan")


class TestHistory(Base):
    __tablename__ = "test_history"
    __table_args__ = (
        Index("idx_history_user",    "user_id"),
        Index("idx_history_type",    "input_type"),
        Index("idx_history_created", "created_at"),
    )

    id            = Column(String(36),  primary_key=True, default=_uuid)
    user_id       = Column(String(36),  ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    input_type    = Column(Enum("code", "api", "user_story"), nullable=False)
    language      = Column(String(20),  nullable=False, default="python")
    input_content = Column(Text,        nullable=False)
    output_result = Column(Text,        nullable=True)
    test_count    = Column(SmallInteger, nullable=False, default=0)
    created_at    = Column(DateTime,    nullable=False, default=datetime.utcnow)

    user = relationship("User", back_populates="history")


class ProjectFile(Base):
    __tablename__ = "project_files"
    __table_args__ = (
        Index("idx_files_user",    "user_id"),
        Index("idx_files_project", "project_name"),
    )

    id           = Column(String(36),  primary_key=True, default=_uuid)
    user_id      = Column(String(36),  ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    project_name = Column(String(255), nullable=False, default="Untitled Project")
    file_name    = Column(String(255), nullable=False)
    file_path    = Column(String(500), nullable=False)
    extension    = Column(String(20),  nullable=True)
    content      = Column(Text,        nullable=True)
    line_count   = Column(Integer,     nullable=False, default=0)
    created_at   = Column(DateTime,    nullable=False, default=datetime.utcnow)

    user = relationship("User", back_populates="files")


class ApiTest(Base):
    __tablename__ = "api_tests"
    __table_args__ = (
        Index("idx_api_user",    "user_id"),
        Index("idx_api_method",  "method"),
        Index("idx_api_created", "created_at"),
    )

    id            = Column(String(36),  primary_key=True, default=_uuid)
    user_id       = Column(String(36),  ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    endpoint      = Column(String(500), nullable=False)
    method        = Column(Enum("GET", "POST", "PUT", "DELETE", "PATCH"), nullable=False)
    request_body  = Column(JSON,        nullable=True)
    headers       = Column(JSON,        nullable=True)
    response_body = Column(JSON,        nullable=True)
    test_result   = Column(Text,        nullable=True)
    language      = Column(String(20),  nullable=False, default="python")
    created_at    = Column(DateTime,    nullable=False, default=datetime.utcnow)

    user = relationship("User", back_populates="api_tests")


class UserActivity(Base):
    __tablename__ = "user_activity"
    __table_args__ = (
        Index("idx_activity_user",    "user_id"),
        Index("idx_activity_action",  "action"),
        Index("idx_activity_created", "created_at"),
    )

    id         = Column(BigInteger,  primary_key=True, autoincrement=True)
    user_id    = Column(String(36),  ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action     = Column(String(100), nullable=False)
    metadata   = Column(JSON,        nullable=True)
    ip_address = Column(String(45),  nullable=True)
    created_at = Column(DateTime,    nullable=False, default=datetime.utcnow)

    user = relationship("User", back_populates="activity")
