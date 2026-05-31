from fastapi import APIRouter, Depends, HTTPException
from auth.deps import require_user
from database.connection import db

router = APIRouter(dependencies=[Depends(require_user)])

@router.get("/profile/{email}")
def get_user(email: str):
    user = db.users.find_one({"email": email}, {"_id": 0, "password": 0})

    if not user:
        raise HTTPException(404, "User not found")

    return user
