from pydantic import BaseModel

class NoteCreate(BaseModel):
    note_title: str
    note_content: str

class NoteUpdate(BaseModel):
    note_title: str
    note_content: str

class UserRegister(BaseModel):
    user_name: str
    user_email: str
    password: str

class UserLogin(BaseModel):
    user_email: str
    password: str
