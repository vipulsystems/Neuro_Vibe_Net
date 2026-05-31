from pydantic import BaseModel
from typing import List, Optional

class SurveyResponse(BaseModel):
    email: str
    answers: List[int]
    total_score: Optional[int] = None

survey_schema = SurveyResponse
