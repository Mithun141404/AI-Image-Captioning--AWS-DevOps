from fastapi import APIRouter
from models.quiz import QuizRequest, QuizResponse, QuizQuestion
from services.quiz_generator import QuizGenerator

router = APIRouter(prefix="/quiz", tags=["quiz"])
quiz_generator = QuizGenerator()

@router.post("/", response_model=QuizResponse)
async def generate_quiz(data: QuizRequest):
    questions = quiz_generator.generate_quiz(data.caption)
    # Convert to QuizQuestion models
    quiz_questions = [QuizQuestion(**q) for q in questions]
    return {"questions": quiz_questions}
