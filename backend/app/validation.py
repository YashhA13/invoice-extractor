from datetime import date
from app.schemas import Invoice

def validate_invoice(invoice: Invoice):
    errors = []
    warnings = []

    required = {
        "vendor": invoice.vendor,
        "invoice_number": invoice.invoice_number,
        "date": invoice.date,
    }
    for field, value in required.items():
        if not value:
            warnings.append(f"Missing field: {field}")

    if invoice.date:
        try:
            date.fromisoformat(invoice.date)
        except ValueError:
            warnings.append("Date is not in YYYY-MM-DD format")

    items_sum = round(sum(item.amount for item in invoice.line_items), 2)
    calculated_total = round(items_sum + invoice.tax, 2)
    if abs(calculated_total - invoice.total) > 0.02:
        errors.append(
            f"Total mismatch: line items ({items_sum:.2f}) + tax "
            f"({invoice.tax:.2f}) = {calculated_total:.2f}, "
            f"but invoice total is {invoice.total:.2f}"
        )

    return {
        "valid": len(errors) == 0 and len(warnings) == 0,
        "errors": errors,
        "warnings": warnings,
        "calculated_items_sum": items_sum,
        "calculated_total": calculated_total
    }
