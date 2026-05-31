from datetime import datetime

def video_session_doc(email: str, file_path: str, result: dict):
    return {
        "email": email,
        "file_path": file_path,
        "result": result,
        "created_at": datetime.utcnow()
    }
