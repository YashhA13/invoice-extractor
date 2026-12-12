
import csv
import io
import json
import fitz

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

from app.extraction import extract_invoice
from app.schemas import Invoice
from app.validation import validate_invoice

load_dotenv()

app = FastAPI(title="Invoice Data Extractor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Invoice Extractor API is running"}


@app.post("/extract")
async def extract(
    file: UploadFile | None = File(default=None),
    invoice_text: str = Form(default="")
):
    try:
        text = invoice_text.strip()
        image_bytes = None
        mime_type = None

        if file and file.filename:
            content = await file.read()
            mime_type = file.content_type or "application/octet-stream"

            if file.filename.lower().endswith(".pdf"):
                pdf = fitz.open(stream=content, filetype="pdf")
                text = "\n".join(page.get_text() for page in pdf)

                if not text.strip():
                    raise HTTPException(
                        400,
                        "This PDF has no selectable text. Try pasting its text."
                    )

            elif mime_type.startswith("image/"):
                image_bytes = content

            else:
                raise HTTPException(400, "Upload a PDF or image.")

        if not text and not image_bytes:
            raise HTTPException(
                400,
                "Upload an invoice or paste invoice text."
            )

        invoice = extract_invoice(
            text=text,
            image_bytes=image_bytes,
            mime_type=mime_type
        )

        result = invoice.model_dump()
        result["validation"] = validate_invoice(invoice)

        return result

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/validate")
async def revalidate(payload: dict):
    try:
        invoice = Invoice.model_validate(payload)

        return validate_invoice(invoice)

    except Exception as e:
        raise HTTPException(400, detail=str(e))


@app.post("/export")
async def export(payload: dict):
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "vendor",
        "invoice_number",
        "date",
        "currency",
        "tax",
        "total",
        "line_items"
    ])

    writer.writerow([
        payload.get("vendor"),
        payload.get("invoice_number"),
        payload.get("date"),
        payload.get("currency"),
        payload.get("tax"),
        payload.get("total"),
        json.dumps(payload.get("line_items", []))
    ])

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=invoice.csv"
        }
    )
