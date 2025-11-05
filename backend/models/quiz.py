from pydantic import BaseModel
from typing import List

class QuizRequest(BaseModel):
    caption: str

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    answer: str

class QuizResponse(BaseModel):
    questions: List[QuizQuestion]
