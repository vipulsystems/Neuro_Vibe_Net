#backens/auth/auth_routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from passlib.hash import argon2
from database.connection import db
from .jwt_handler import create_token
from datetime import datetime
from models.user_schema import user_schema

router = APIRouter(tags=["Auth"])


class RegisterModel(BaseModel):
    # Personal Information
    name: str
    email: EmailStr
    password: str
    phone: str
    gender: str
    dob: str

    # Profile Details
    occupation: str
    marital_status: str
    education_level: str
    location: str

    # Mental Health History
    previous_diagnosis: list[str]
    on_medication: bool
    therapy_before: bool
    family_history: bool
    self_harm_history: bool

    # Emergency Contact
    emergency_contact_name: str
    emergency_contact_phone: str
    emergency_relationship: str

    # Consent
    consent_ai: bool
    consent_terms: bool

    role: str = "user"


class LoginModel(BaseModel):
    email: EmailStr
    password: str


@router.post("/register")
def register(user: RegisterModel):
    if not user.consent_terms:
        raise HTTPException(403, "You must accept the terms to register.")

    if db.users.find_one({"email": user.email}):
        raise HTTPException(400, "Email already exists")

    # Hash password
    hashed_password = argon2.hash(user.password)

    # Convert request → dict
    user_data = user.dict(exclude={"password"})

    # Add system fields
    user_data["password"] = hashed_password
    user_data["created_at"] = datetime.utcnow()
    user_data["last_updated"] = datetime.utcnow()

    # Risk logic
    user_data["risk_flag"] = "HIGH" if user.self_harm_history else "NORMAL"

    # Save
    db.users.insert_one(user_data)

    # Log
    db.model_logs.insert_one({
        "type": "REGISTER",
        "user_email": user.email,
        "risk_level": user_data["risk_flag"],
        "timestamp": datetime.utcnow()
    })

    # Token
    token = create_token(user.email)

    return {
        "message": "Account created successfully",
        "token": token,
        "user": {
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "risk_flag": user_data["risk_flag"]
        }
    }


@router.post("/login")
def login(data: LoginModel):
    user = db.users.find_one({"email": data.email})
    if not user or not argon2.verify(data.password, user["password"]):
        raise HTTPException(401, "Invalid credentials")

    token = create_token(user["email"])

    return {
        "token": token,
        "user": {
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "risk_flag": user.get("risk_flag", "NORMAL")
        }
    }

@router.get("/profile/{email}")
def get_profile(email: str):
    user = db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        raise HTTPException(404, "User not found")
    return user
