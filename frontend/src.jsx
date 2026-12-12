
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

// Deployed Render backend
const API_BASE = 'https://invoice-extractor-ea9h.onrender.com';

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, options);

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Server returned an invalid response.');
  }

  if (!response.ok) {
    throw new Error(
      result.detail || `Request failed (${response.status})`
    );
  }

  return result;
}

function App() {
  const [file, setFile] = useState(null);
  const [invoiceText, setInvoiceText] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState('');

  // Extract invoice
  async function extract() {
    if (!file && !invoiceText.trim()) {
      setError('Please upload an invoice or paste invoice text.');
      return;
    }

    setBusy(true);
    setError('');
    setData(null);

    const form = new FormData();

    if (file) form.append('file', file);
    form.append('invoice_text', invoiceText);

    try {
      const result = await apiRequest('/extract', {
        method: 'POST',
        body: form
      });

      setData(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Update extracted fields
  function update(key, value) {
    setData(prev => ({
      ...prev,
      [key]: value
    }));
  }

  // Convert numeric fields before sending to backend
  function preparePayload() {
    const number = (value, field) => {
      if (value === '' || value === null || value === undefined) {
        throw new Error(`${field} cannot be empty.`);
      }

      const parsed = Number(value);

      if (!Number.isFinite(parsed)) {
        throw new Error(`${field} must be a valid number.`);
      }

      return parsed;
    };

    return {
      ...data,
      tax: number(data.tax, 'Tax'),
      total: number(data.total, 'Total'),

      line_items: data.line_items.map(item => ({
        ...item,
        quantity: number(item.quantity, 'Quantity'),
        unit_price: number(item.unit_price, 'Unit price'),
        amount: number(item.amount, 'Amount')
      }))
    };
  }

  // Revalidate edited invoice
  async function revalidate() {
    setValidating(true);

    try {
      const payload = preparePayload();

      const result = await apiRequest('/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      setData(prev => ({
        ...prev,
        validation: result
      }));

      alert('Invoice revalidated successfully!');
    } catch (e) {
      alert(e.message);
    } finally {
      setValidating(false);
    }
  }

  // Export invoice as CSV
  async function exportCsv() {
    try {
      const payload = preparePayload();

      const response = await fetch(`${API_BASE}/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('CSV export failed.');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'invoice.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);

    } catch (e) {
      alert(e.message);
    }
  }

  // Update individual line items
  function updateItem(index, key, value) {
    setData(prev => ({
      ...prev,
      line_items: prev.line_items.map((item, i) =>
        i === index
          ? { ...item, [key]: value }
          : item
      )
    }));
  }

  return (
    <main>
      <header>
        <div className="eyebrow">AI DOCUMENT AUTOMATION</div>
        <h1>Invoice Data Extractor</h1>
        <p>Turn messy invoices into structured, validated data.</p>
      </header>

      {/* Upload Section */}
      <section className="panel">
        <h2>1. Upload invoice</h2>

        <label className="drop">
          <span>Choose PDF or image</span>

          <input
            type="file"
            accept=".pdf,image/*"
            onChange={e => setFile(e.target.files[0] || null)}
          />

          <small>
            {file ? file.name : 'PDF, PNG, JPG supported'}
          </small>
        </label>

        <div className="or">OR PASTE INVOICE TEXT</div>

        <textarea
          value={invoiceText}
          onChange={e => setInvoiceText(e.target.value)}
          placeholder="Paste invoice text here..."
          rows="5"
        />

        <button onClick={extract} disabled={busy}>
          {busy ? 'Extracting...' : 'Extract invoice data'}
        </button>

        {error && <p className="error">{error}</p>}
      </section>

      {/* Results Section */}
      {data && (
        <section className="panel">

          <div className="result-head">
            <h2>2. Review extracted fields</h2>

            <span className={
              data.validation.valid ? 'good' : 'bad'
            }>
              {data.validation.valid
                ? 'Validated'
                : 'Needs review'}
            </span>
          </div>

          {/* Invoice Fields */}
          <div className="fields">
            {[
              'vendor',
              'invoice_number',
              'date',
              'currency',
              'tax',
              'total'
            ].map(key => (
              <label key={key}>
                {key.replace('_', ' ')}

                <input
                  type="text"
                  inputMode={
                    ['tax', 'total'].includes(key)
                      ? 'decimal'
                      : 'text'
                  }
                  value={data[key] ?? ''}
                  onChange={e => update(key, e.target.value)}
                />
              </label>
            ))}
          </div>

          {/* Line Items */}
          <h3>Line items</h3>

          <div className="items">
            {data.line_items.map((item, index) => (
              <div className="item" key={index}>

                <input
                  aria-label="Description"
                  value={item.description ?? ''}
                  onChange={e =>
                    updateItem(index, 'description', e.target.value)
                  }
                />

                <input
                  aria-label="Quantity"
                  type="text"
                  inputMode="decimal"
                  value={item.quantity ?? ''}
                  onChange={e =>
                    updateItem(index, 'quantity', e.target.value)
                  }
                />

                <input
                  aria-label="Unit price"
                  type="text"
                  inputMode="decimal"
                  value={item.unit_price ?? ''}
                  onChange={e =>
                    updateItem(index, 'unit_price', e.target.value)
                  }
                />

                <input
                  aria-label="Amount"
                  type="text"
                  inputMode="decimal"
                  value={item.amount ?? ''}
                  onChange={e =>
                    updateItem(index, 'amount', e.target.value)
                  }
                />

              </div>
            ))}
          </div>

          <p className="muted">
            Confidence: {data.confidence}
          </p>

          {/* Validation Results */}
          <div className="validation">
            <b>Validation results</b>

            <p>
              Calculated total: {data.validation.calculated_total}
            </p>

            {data.validation.errors.map((message, index) => (
              <p className="error" key={index}>
                ⚠ {message}
              </p>
            ))}

            {data.validation.warnings.map((message, index) => (
              <p className="warn" key={index}>
                ⚠ {message}
              </p>
            ))}

            {!data.validation.errors.length &&
              !data.validation.warnings.length && (
                <p className="good">
                  No issues detected.
                </p>
              )}
          </div>

          {/* Actions */}
          <button
            onClick={revalidate}
            disabled={validating}
          >
            {validating ? 'Revalidating...' : 'Revalidate'}
          </button>

          <button onClick={exportCsv}>
            Export CSV
          </button>

          <button
            className="secondary"
            onClick={() => setData(null)}
          >
            Clear result
          </button>

        </section>
      )}

      <footer>
        Built with FastAPI, Gemini and React
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
