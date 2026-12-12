# AI-Powered Invoice and Receipt Data Extraction

## 1. Project Overview

An AI-powered application that extracts structured information from invoices and receipts using Google's Gemini API. It converts unstructured invoice documents into structured JSON data and validates extracted information using Python.

## 2. Features

- Upload PDF and image invoices.
- Paste invoice text directly.
- AI-powered information extraction using Gemini.
- Structured JSON output.
- Pydantic schema validation.
- Automatic invoice total verification.
- Detection of missing fields and incorrect totals.
- Editable extracted information.
- Revalidation after editing.
- CSV export.
- Field-level extraction accuracy evaluation.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Styling | CSS |
| Backend | Python, FastAPI |
| AI Model | Google Gemini |
| Data Validation | Pydantic |
| PDF Processing | PyMuPDF |
| Export | CSV |

## 4. System Architecture

1. User uploads an invoice or enters invoice text.
2. FastAPI receives the input.
3. PDF text is extracted using PyMuPDF, or image data is sent to Gemini.
4. Gemini extracts invoice fields.
5. Pydantic validates the structured response.
6. Python independently calculates invoice totals.
7. Errors and missing fields are displayed.
8. Users can edit extracted fields and revalidate.
9. Corrected information can be exported as CSV.

## 5. Installation

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file containing:

```env
GEMINI_API_KEY=your_api_key
```

Start backend:

```bash
python -m uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## 6. API Endpoints

- GET / — Backend status.
- POST /extract — Invoice extraction.
- POST /validate — Revalidate edited invoice data.
- POST /export — Export invoice data as CSV.

## 7. Testing

A dataset of 15 sample invoices is generated for extraction evaluation. The dataset includes invoices with deliberately incorrect totals to test validation.

The evaluation script calculates field-level extraction accuracy against expected values.

## 8. Future Scope

- OCR for scanned PDFs.
- Batch invoice processing.
- Database storage and invoice history.
- User authentication.
- Cloud deployment.
- Multi-currency support.

## 9. Conclusion

The application demonstrates how generative AI can automate invoice data extraction while combining structured validation and deterministic business rules to improve reliability.

TERMINAL OUTPUT- 
Testing invoice 1/15...
Extracted: Nova Electronics NE-101

Testing invoice 2/15...
Extracted: Fresh Mart FM-202

Testing invoice 3/15...
Extracted: Urban Furniture UF-303

Testing invoice 4/15...
Extracted: Tech World TW-404

Testing invoice 5/15...
Extracted: ABC Stationery AS-505

Testing invoice 6/15...
Extracted: Global Traders GT-606

Testing invoice 7/15...
Extracted: City Pharmacy CP-707

Testing invoice 8/15...
Extracted: Digital Hub DH-808

Testing invoice 9/15...
Extracted: Office Supplies OS-909

Testing invoice 10/15...
Extracted: Alpha Stores AL-010

Testing invoice 11/15...
Extracted: Metro Systems MS-111

Testing invoice 12/15...
Extracted: Bright Lights BL-212

Testing invoice 13/15...
Extracted: Food Express FE-313

Testing invoice 14/15...
Extracted: Smart Devices SD-414

Testing invoice 15/15...
Extracted: Prime Hardware PH-515

========== ACCURACY REPORT ==========
vendor: 15/15 = 100.00%
invoice_number: 15/15 = 100.00%
date: 15/15 = 100.00%
tax: 15/15 = 100.00%
total: 15/15 = 100.00%
-------------------------------------
OVERALL FIELD ACCURACY: 100.00%
FAILED INVOICES: 0
=====================================