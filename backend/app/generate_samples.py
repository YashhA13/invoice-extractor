
import os
import json

os.makedirs("samples", exist_ok=True)

invoices = [
    ("Nova Electronics", "NE-101", "2026-01-10", 100, 1100, "Laptop", 1, 1000),
    ("Fresh Mart", "FM-202", "2026-02-12", 18, 118, "Rice", 2, 50),
    ("Urban Furniture", "UF-303", "2026-03-15", 500, 5500, "Chair", 2, 2500),
    ("Tech World", "TW-404", "2026-04-01", 90, 590, "Keyboard", 2, 250),
    ("ABC Stationery", "AS-505", "2026-04-19", 10, 110, "Pens", 10, 10),
    ("Global Traders", "GT-606", "2026-05-20", 200, 2200, "Monitor", 2, 1000),
    ("City Pharmacy", "CP-707", "2026-06-11", 25, 275, "Medicines", 5, 50),
    ("Digital Hub", "DH-808", "2026-07-14", 150, 1650, "Mouse", 3, 500),
    ("Office Supplies", "OS-909", "2026-08-02", 50, 550, "Paper", 10, 50),
    ("Alpha Stores", "AL-010", "2026-08-25", 30, 330, "Bags", 3, 100),
    ("Metro Systems", "MS-111", "2026-09-09", 100, 1200, "Router", 2, 500),
    ("Bright Lights", "BL-212", "2026-09-21", 40, 440, "LED bulbs", 4, 100),
    ("Food Express", "FE-313", "2026-10-05", 60, 660, "Groceries", 6, 100),
    ("Smart Devices", "SD-414", "2026-11-12", 80, 880, "Headphones", 2, 400),
    ("Prime Hardware", "PH-515", "2026-12-01", 120, 1320, "Tools", 3, 400),
]

# Deliberately incorrect totals
invoices[3] = (*invoices[3][:4], 600, *invoices[3][5:])
invoices[8] = (*invoices[8][:4], 600, *invoices[8][5:])
invoices[12] = (*invoices[12][:4], 700, *invoices[12][5:])

expected = []

for i, (vendor, number, date, tax, total, name, quantity, price) in enumerate(invoices):

    amount = quantity * price

    layouts = [
        f"INVOICE\n{vendor}\nInvoice Number: {number}\nDate: {date}\n{name} x {quantity}: {amount}\nTax: {tax}\nGrand Total: {total}",

        f"SUPPLIER: {vendor}\nREF: {number}\nISSUED: {date}\nITEMS\n{name} = {amount}\nVAT {tax}\nAMOUNT DUE {total}",

        f"{vendor}\nInvoice #{number}\nDate: {date}\nDescription: {name}\nQty: {quantity}\nUnit Price: {price}\nAmount: {amount}\nTax: {tax}\nTotal Payable: {total}"
    ]

    content = layouts[i % 3]

    with open(f"samples/invoice_{i+1:02}.txt", "w") as f:
        f.write(content)

    expected.append({
        "vendor": vendor,
        "invoice_number": number,
        "date": date,
        "tax": tax,
        "total": total,
        "expected_items_sum": amount
    })

with open("samples/expected.json", "w") as f:
    json.dump(expected, f, indent=2)

print("Successfully generated 15 sample invoices!")
print("3 invoices contain deliberately incorrect totals.")
