
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

// Deployed Render backend
const API_BASE = 'https://invoice-extractor-ea9h.onrender.com';

function App() {
  const [file, setFile] = useState(null);
  const [invoiceText, setInvoiceText] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function extract() {
    setBusy(true);
    setError('');
    setData(null);

    const form = new FormData();

    if (file) form.append('file', file);
    form.append('invoice_text', invoiceText);

    try {
      const r = await fetch(`${API_BASE}/extract`, {
        method: 'POST',
        body: form
      });

      const json = await r.json();

      if (!r.ok) throw new Error(json.detail || 'Extraction failed');

      setData(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function update(key, value) {
    setData(d => ({ ...d, [key]: value }));
  }

  function preparePayload() {
    return {
      ...data,
      tax: Number(data.tax || 0),
      total: Number(data.total || 0),
      line_items: data.line_items.map(item => ({
        ...item,
        quantity: Number(item.quantity || 0),
        unit_price: Number(item.unit_price || 0),
        amount: Number(item.amount || 0)
      }))
    };
  }

  async function revalidate() {
    try {
      const response = await fetch(`${API_BASE}/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preparePayload())
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || 'Validation failed');
      }

      setData(prev => ({
        ...prev,
        validation: result
      }));

      alert('Invoice revalidated successfully!');
    } catch (error) {
      alert(error.message);
    }
  }

  async function exportCsv() {
    try {
      const r = await fetch(`${API_BASE}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preparePayload())
      });

      if (!r.ok) throw new Error('CSV export failed');

      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');

      a.href = url;
      a.download = 'invoice.csv';
      a.click();

      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <main>
      <header>
        <div className="eyebrow">AI DOCUMENT AUTOMATION</div>
        <h1>Invoice Data Extractor</h1>
        <p>Turn messy invoices into structured, validated data.</p>
      </header>

      <section className="panel">
        <h2>1. Upload invoice</h2>

        <label className="drop">
          <span>Choose PDF or image</span>
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={e => setFile(e.target.files[0])}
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

      {data && (
        <section className="panel">
          <div className="result-head">
            <h2>2. Review extracted fields</h2>
            <span className={data.validation.valid ? 'good' : 'bad'}>
              {data.validation.valid ? 'Validated' : 'Needs review'}
            </span>
          </div>

          <div className="fields">
            {['vendor', 'invoice_number', 'date', 'currency', 'tax', 'total'].map(k => (
              <label key={k}>
                {k.replace('_', ' ')}
                <input
                  type="text"
                  inputMode={['tax', 'total'].includes(k) ? 'decimal' : 'text'}
                  value={data[k] ?? ''}
                  onChange={e => update(k, e.target.value)}
                />
              </label>
            ))}
          </div>

          <h3>Line items</h3>

          <div className="items">
            {data.line_items.map((item, i) => (
              <div className="item" key={i}>
                <input
                  aria-label="Description"
                  value={item.description}
                  onChange={e => update('line_items',
                    data.line_items.map((x, j) =>
                      j === i ? { ...x, description: e.target.value } : x
                    )
                  )}
                />

                <input
                  aria-label="Quantity"
                  type="text"
                  inputMode="decimal"
                  value={item.quantity ?? ''}
                  onChange={e => update('line_items',
                    data.line_items.map((x, j) =>
                      j === i ? { ...x, quantity: e.target.value } : x
                    )
                  )}
                />

                <input
                  aria-label="Unit price"
                  type="text"
                  inputMode="decimal"
                  value={item.unit_price ?? ''}
                  onChange={e => update('line_items',
                    data.line_items.map((x, j) =>
                      j === i ? { ...x, unit_price: e.target.value } : x
                    )
                  )}
                />

                <input
                  aria-label="Amount"
                  type="text"
                  inputMode="decimal"
                  value={item.amount ?? ''}
                  onChange={e => update('line_items',
                    data.line_items.map((x, j) =>
                      j === i ? { ...x, amount: e.target.value } : x
                    )
                  )}
                />
              </div>
            ))}
          </div>

          <p className="muted">
            Confidence: {data.confidence}
          </p>

          <div className="validation">
            <b>Validation results</b>

            <p>
              Calculated total: {data.validation.calculated_total}
            </p>

            {data.validation.errors.map((x, i) => (
              <p className="error" key={i}>⚠ {x}</p>
            ))}

            {data.validation.warnings.map((x, i) => (
              <p className="warn" key={i}>⚠ {x}</p>
            ))}

            {!data.validation.errors.length &&
              !data.validation.warnings.length && (
                <p className="good">No issues detected.</p>
              )}
          </div>

          <button onClick={revalidate}>Revalidate</button>
          <button onClick={exportCsv}>Export CSV</button>
          <button className="secondary" onClick={() => setData(null)}>
            Clear result
          </button>
        </section>
      )}

      <footer>Built with FastAPI, Gemini and React</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
