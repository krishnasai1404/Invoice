import React, { useEffect, useState } from "react";

function InvoiceHistory({ containerStyle }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/all-invoices")
      .then((res) => res.json())
      .then((data) => {
        setInvoices(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching invoices:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading invoice history...</p>;

  if (invoices.length === 0) return <p>No invoices found.</p>;

  return (
    <div style={containerStyle}>
      <h3>📜 Saved Invoices</h3>
      {invoices.map((invoice, index) => (
        <div key={index} style={{ padding: "10px", marginBottom: "15px", background: "#f0f0f0", borderRadius: "5px" }}>
          <p><strong>Customer:</strong> {invoice.name}</p>
          <p><strong>Email:</strong> {invoice.email}</p>
          <p><strong>Items:</strong></p>
          <ul>
            {invoice.items.map((item, i) => (
              <li key={i}>
                {item.desc} — Rs. {item.price} × {item.qty} = Rs. {(item.total || 0).toFixed(2)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default InvoiceHistory;
