from pydantic import BaseModel, Field
from typing import Optional

class LineItem(BaseModel):
    description: str
    quantity: float = 1
    unit_price: float = 0
    amount: float = 0

class Invoice(BaseModel):
    vendor: Optional[str] = None
    invoice_number: Optional[str] = None
    date: Optional[str] = None
    currency: Optional[str] = "INR"
    line_items: list[LineItem] = Field(default_factory=list)
    tax: float = 0
    total: float = 0
    confidence: str = "medium"
