from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .models import User, Note
from .schemas import UserRegister, UserLogin, NoteCreate, NoteUpdate
from .database import get_db
from .auth import create_token, get_current_user
import bcrypt

router = APIRouter()

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(user: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter_by(user_email=user.user_email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = bcrypt.hashpw(user.password.encode(), bcrypt.gensalt()).decode()
    new_user = User(user_name=user.user_name, user_email=user.user_email, password=hashed)
    db.add(new_user)
    db.commit()
    return {"msg": "User registered"}

@router.post("/login")
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(user_email=data.user_email).first()
    if not user or not bcrypt.checkpw(data.password.encode(), user.password.encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user.user_id)
    return {"access_token": token, "token_type": "bearer", "userName": user.user_name}

@router.post("/notes", status_code=status.HTTP_201_CREATED)
def create_note(note: NoteCreate, user_id=Depends(get_current_user), db: Session = Depends(get_db)):
    new_note = Note(note_title=note.note_title, note_content=note.note_content, user_id=user_id)
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return {"msg": "Note created", "note_id": new_note.note_id}

@router.get("/notes")
def get_notes(user_id=Depends(get_current_user), db: Session = Depends(get_db)):
    notes = db.query(Note).filter_by(user_id=user_id).all()
    return notes

# Update note by ID (only owner)
@router.put("/notes/{note_id}")
def update_note(note_id: str, note_update: NoteUpdate, user_id=Depends(get_current_user), db: Session = Depends(get_db)):
    note = db.query(Note).filter_by(note_id=note_id, user_id=user_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    if note_update.note_title is not None:
        note.note_title = note_update.note_title
    if note_update.note_content is not None:
        note.note_content = note_update.note_content

    db.commit()
    db.refresh(note)
    return {"msg": "Note updated"}

@router.delete("/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note_id: str, user_id=Depends(get_current_user), db: Session = Depends(get_db)):
    note = db.query(Note).filter_by(note_id=note_id, user_id=user_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    db.delete(note)
    db.commit()
    return
