
import json

from google import genai

from app.core.config import settings


class AIService:

    @staticmethod
    def classify_ticket(subject: str, description: str) -> dict:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        prompt = f"""
        You are an AI customer support ticket classification system.

        Analyze the following support ticket.

        Subject: {subject}
        Description: {description}

        Choose exactly one category from:
        Technical, Billing, Account, General

        Choose exactly one priority from:
        low, medium, high, urgent

        Return ONLY valid JSON in this format:
        {{
            "category": "Technical",
            "priority": "high",
            "reason": "The customer cannot access an important service."
        }}
        """

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
            },
        )

        result = json.loads(response.text)

        category = result.get("category")
        priority = result.get("priority")
        reason = result.get("reason")

        allowed_categories = {"Technical", "Billing", "Account", "General"}
        allowed_priorities = {"low", "medium", "high", "urgent"}

        if category not in allowed_categories:
            raise ValueError("AI returned an invalid ticket category")

        if priority not in allowed_priorities:
            raise ValueError("AI returned an invalid ticket priority")

        if not isinstance(reason, str) or not reason.strip():
            raise ValueError("AI returned an invalid classification reason")

        return {
            "category": category,
            "priority": priority,
            "reason": reason.strip(),
        }
