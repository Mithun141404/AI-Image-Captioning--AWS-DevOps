from typing import List
import random

class QuizGenerator:
    def generate_quiz(self, caption: str) -> List[dict]:
        # Very simple rule-based quiz generation for demo
        # Example: "A red ball on grass." -> question about color
        color_options = ["red", "blue", "green", "yellow", "purple"]
        lower_caption = caption.lower()
        color = next((c for c in color_options if c in lower_caption), None)
        if color:
            options = random.sample([c for c in color_options if c != color], 2)
            options.append(color)
            random.shuffle(options)
            return [{
                "question": "What color is the object?",
                "options": options,
                "answer": color
            }]
        # Fallback generic question
        return [{
            "question": "What is in the picture?",
            "options": [caption, "A cat", "A car"],
            "answer": caption
        }]
