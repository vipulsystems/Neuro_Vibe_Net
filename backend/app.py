from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import initialize_database
from auth.auth_routes import router as auth_router
from routes.survey_routes import router as survey_router
from routes.audio_routes import router as audio_router
from routes.video_routes import router as video_router
from routes.prediction_routes import router as prediction_router
from routes.user_routes import router as user_router
from routes.admin_routes import router as admin_router
from routes.report_routes import router as report_router
from routes.therapist_routes import router as therapist_router
from routes.reminder_routes import router as reminder_router
from routes.recording_routes import router as recording_router

app = FastAPI(title="NeuroVibeNet API", version="1.0.0")

# Initialize DB
initialize_database()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------- Register Routes -------
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(survey_router, prefix="/survey", tags=["Behavioral Survey"])
app.include_router(audio_router, prefix="/audio", tags=["Audio Analysis"])
app.include_router(video_router, prefix="/video", tags=["Video Analysis"])
app.include_router(prediction_router, tags=["Fusion Prediction"])
app.include_router(user_router, prefix="/user", tags=["User"])
app.include_router(admin_router)
app.include_router(report_router)
app.include_router(therapist_router)
app.include_router(reminder_router)
app.include_router(recording_router)

@app.get("/")
def home():
    return {"message": "NeuroVibeNet Backend Running"}
