# backend/models/user_schema.py
from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserDB(BaseModel):
    id: Optional[str]
    name: str
    email: EmailStr
    hashed_password: str

class UserPublic(BaseModel):
    name: str
    email: EmailStr

# For auth_routes → used as return schema
user_schema = UserPublic
