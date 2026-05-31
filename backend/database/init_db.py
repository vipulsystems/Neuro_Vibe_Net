from database.connection import db
import gridfs

def initialize_database():
    print("🔧 Checking MongoDB Schema...")

    # --- Collections to ensure exist ---
    required_collections = [
        "users",
        "behavior_surveys",
        "audio_records",
        "video_records",
        "assessments",
        "model_logs",
        "therapists"
    ]

    for col in required_collections:
        if col not in db.list_collection_names():
            db.create_collection(col)
            print(f"📁 Created collection: {col}")

    # --- Ensure index on users.email (unique login) ---
    db.users.create_index("email", unique=True)
    print("🔒 Ensured unique index on users.email")

    # --- Create GridFS bucket ---
    fs = gridfs.GridFS(db)
    print("🎥 Audio/Video GridFS ready")

    print("✅ MongoDB initialized successfully")
