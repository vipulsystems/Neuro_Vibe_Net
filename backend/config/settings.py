#backend/config/settings.py
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "NeuroVibeNet"

JWT_SECRET = os.getenv("JWT_SECRET", "NEUROVIBE_SECRET_KEY")
JWT_ALGO = "HS256"
