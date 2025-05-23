from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from uuid import uuid4
from .database import Base

class User(Base):
    __tablename__ = "users"
    user_id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    user_name = Column(String(100))
    user_email = Column(String(100), unique=True)
    password = Column(String(255))
    jwt_token = Column(String(255), nullable=True)
    last_update = Column(DateTime, default=datetime.utcnow)
    create_on = Column(DateTime, default=datetime.utcnow)

    notes = relationship("Note", back_populates="user")

class Note(Base):
    __tablename__ = "notes"
    note_id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    note_title = Column(String(255))
    note_content = Column(String(255))
    last_update = Column(DateTime, default=datetime.utcnow)
    created_on = Column(DateTime, default=datetime.utcnow)
    user_id = Column(String(36), ForeignKey("users.user_id"))
    user = relationship("User", back_populates="notes")
