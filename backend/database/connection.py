# backend/database/connection.py
from pymongo import MongoClient, ASCENDING
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

client = MongoClient(MONGO_URI)
db = client["NeuroVibeNet"]


def initialize_database():
    """
    Create basic collections + indexes if they don't exist.
    Collections autoload in MongoDB; indexes help performance.
    """
    # Users
    db.users.create_index([("email", ASCENDING)], unique=True)

    # Store per-user prediction history
    db.predictions.create_index([("user_email", ASCENDING), ("created_at", ASCENDING)])

    # Logs for ML monitoring
    db.model_logs.create_index([("model_name", ASCENDING), ("timestamp", ASCENDING)])
