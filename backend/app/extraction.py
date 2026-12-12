
import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas import Invoice

# Load environment variables from backend/.env
load_dotenv()

# Read API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found. Check your backend/.env file")

client = genai.Client(api_key=api_key)

PROMPT = """
Extract invoice information from the supplied document.
Return ONLY valid JSON with these keys:
vendor, invoice_number, date, currency, line_items, tax, total, confidence.

Each line_items entry must have:
description, quantity, unit_price, amount.

Use numbers for numeric fields.
Use YYYY-MM-DD for dates when possible.
Do not invent missing values.
Use null for missing text fields and 0 for missing numbers.
Confidence must be high, medium, or low.
Preserve the invoice's stated total even if arithmetic is wrong.
"""

def extract_invoice(text="", image_bytes=None, mime_type=None):
    parts = [PROMPT]

    if text:
        parts.append("INVOICE CONTENT:\n" + text)

    if image_bytes:
        parts.append(
            types.Part.from_bytes(
                data=image_bytes,
                mime_type=mime_type or "image/jpeg"
            )
        )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=parts,
        config=types.GenerateContentConfig(
            response_mime_type="application/json"
        )
    )

    data = json.loads(response.text)
    return Invoice.model_validate(data)
