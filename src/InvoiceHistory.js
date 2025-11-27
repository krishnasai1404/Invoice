import React, { useState, useEffect } from 'react';

const InvoiceHistory = ({ containerStyle }) => {
    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch invoices from the backend
    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                // Ensure this URL matches your backend endpoint!
                const response = await fetch('http://localhost:5000/invoices');
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setInvoices(data);
                setError(null);
            } catch (err) {
                console.error("Error fetching invoices:", err);
                setError("Could not load invoice history. Ensure your backend is running.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchInvoices();
    }, []);


    // ⭐️ FIX: Light Mode Text Color Styles for Readability ⭐️
    const darkTextColor = {
        color: '#333333', // Dark text for high contrast on light background
        lineHeight: '1.6',
    };

    const invoiceItemStyle = {
        backgroundColor: '#fefefe', // Very light background for individual items
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '15px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)', 
        border: '1px solid #eee', 
        ...darkTextColor // Apply the readable dark text color
    };


    // --- Render Logic ---

    if (isLoading) {
        return <div style={{...containerStyle, textAlign: 'center', color: '#007bff'}}>Loading Records...</div>;
    }

    if (error) {
        return <div style={{...containerStyle, color: '#dc3545'}}>Error: {error}</div>;
    }

    return (
        <div style={containerStyle}>
            <h3 style={{ color: "#007bff", borderBottom: "1px solid #e0e0e0", paddingBottom: "10px", marginTop: "0" }}>
                📜 Saved Invoices
            </h3>
            
            {invoices.length === 0 ? (
                <p style={darkTextColor}>No invoices saved yet. Submit one!</p>
            ) : (
                <div>
                    {invoices.map((invoice, index) => (
                        <div key={index} style={invoiceItemStyle}>
                            <p><strong>Customer:</strong> {invoice.name}</p>
                            <p><strong>Email:</strong> {invoice.email}</p>
                            
                            <p style={{marginTop: '10px', fontWeight: 'bold'}}>Items:</p>
                            <ul style={{ paddingLeft: '20px' }}>
                                {invoice.items.map((item, itemIndex) => (
                                    <li key={itemIndex} style={{listStyleType: 'disc'}}>
                                        {item.desc} — Rs. {item.price} &times; {item.qty} = **Rs. {item.total.toFixed(2)}**
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default InvoiceHistory;