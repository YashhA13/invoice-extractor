
import json
import time
from app.extraction import extract_invoice

with open("samples/expected.json") as f:
    expected = json.load(f)

fields = ["vendor", "invoice_number", "date", "tax", "total"]

correct = {field: 0 for field in fields}
failed = 0

for i, actual in enumerate(expected):
    print(f"\nTesting invoice {i+1}/15...")

    try:
        with open(f"samples/invoice_{i+1:02}.txt") as f:
            invoice_text = f.read()

        result = extract_invoice(text=invoice_text).model_dump()

        for field in fields:
            predicted = result.get(field)
            target = actual[field]

            if field in ["tax", "total"]:
                match = abs(float(predicted or 0) - float(target)) < 0.01
            else:
                match = str(predicted).strip().lower() == str(target).strip().lower()

            if match:
                correct[field] += 1

        print("Extracted:", result.get("vendor"), result.get("invoice_number"))

    except Exception as e:
        failed += 1
        print("FAILED:", str(e))

    time.sleep(1)

print("\n========== ACCURACY REPORT ==========")

for field in fields:
    accuracy = correct[field] / len(expected) * 100
    print(f"{field}: {correct[field]}/{len(expected)} = {accuracy:.2f}%")

overall = sum(correct.values()) / (len(expected) * len(fields)) * 100

print("-------------------------------------")
print(f"OVERALL FIELD ACCURACY: {overall:.2f}%")
print(f"FAILED INVOICES: {failed}")
print("=====================================")
