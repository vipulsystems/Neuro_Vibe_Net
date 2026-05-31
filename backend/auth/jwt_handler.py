#backend/auth/jwt_handler.py
from datetime import datetime, timedelta
from jose import jwt, JWTError
from config.settings import JWT_SECRET, JWT_ALGO

TOKEN_EXPIRE_DAYS = 1  # adjustable


def create_token(email: str):
    payload = {
        "sub": email,
        "exp": datetime.utcnow() + timedelta(days=TOKEN_EXPIRE_DAYS),
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_token(token: str):
    """
    Decodes JWT and returns payload if valid.
    Returns None if token is invalid or expired.
    """

    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
        return payload  # example: {"sub": "test@email.com"}
    except JWTError:
        return None
