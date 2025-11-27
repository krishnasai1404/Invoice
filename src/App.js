import React, { useState } from "react";
// Import your components
import InvoiceForm from "./Components/InvoiceForm";
import ItemsList from "./Components/ItemsList";
import TotalSummary from "./Components/TotalSummary";
import InvoiceHistory from "./Components/InvoiceHistory";

function App() {
  const [items, setItems] = useState([{ desc: "", price: "", qty: "", total: 0 }]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    const price = parseFloat(updated[index].price) || 0;
    const qty = parseInt(updated[index].qty) || 0;
    updated[index].total = price * qty;
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { desc: "", price: "", qty: "", total: 0 }]);
  };

  const deleteItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const tax = subtotal * 0.18;
  const grandTotal = subtotal + tax;

  const sendToBackend = async () => {
    try {
      const response = await fetch("http://localhost:5000/save-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, items })
      });

      const result = await response.json();
      console.log(result.message);
      alert("✅ Invoice submitted successfully!");

      // Reset form fields
      setName("");
      setEmail("");
      setItems([{ desc: "", price: "", qty: "", total: 0 }]);
      
    } catch (err) {
      console.error("Error sending invoice:", err);
      alert("❌ Failed to submit invoice");
    }
  };


  // --- REPEATING LKS UTILITY COMPONENT ---
  const RepeatingLKS = () => {
    const textStyle = {
      fontSize: '50px',
      color: '#CCCCCC', // Light gray color for subtlety
      opacity: 0.1,
      fontFamily: 'Arial, sans-serif',
      fontWeight: 'bold',
      transform: 'rotate(-45deg)', // Rotate for diagonal pattern
      position: 'absolute',
    };

    const count = 15; // Controls density
    const elements = [];
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        elements.push(
          <span 
            key={`${i}-${j}`} 
            style={{ 
              ...textStyle, 
              // Position the text diagonally across the screen
              top: `${i * 150 - 50}px`, 
              left: `${j * 150 - 50}px`, 
              opacity: (i + j) % 3 === 0 ? 0.05 : 0.03 // Varying opacity for depth
            }}
          >
            LKS
          </span>
        );
      }
    }

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, overflow: 'hidden' }}>
        {elements}
      </div>
    );
  };


  // --- PLEASANT LIGHT MODE STYLES ---

  const appContainerStyle = {
    // Background is now a flat color, as the pattern is a separate layer
    background: "#f0f2f5", 
    color: "#333333", 
    padding: "30px",
    maxWidth: "900px",
    margin: "auto",
    fontFamily: "Inter, 'Segoe UI', Roboto, sans-serif", 
    minHeight: "100vh",
    boxShadow: "0 0 20px rgba(0,0,0,0.05)", 
    borderRadius: "12px", 
  };

  const cardStyle = {
    padding: "25px",
    backgroundColor: "#ffffff", 
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.1)", 
    marginBottom: "25px",
    border: "1px solid #e0e0e0", 
  };

  const inputStyle = {
    padding: "12px",
    marginRight: "10px",
    borderRadius: "6px",
    border: "1px solid #cccccc",
    backgroundColor: "#f9f9f9", 
    color: "#333333",
    width: "180px", 
    fontSize: "1rem",
    transition: "border-color 0.3s, box-shadow 0.3s",
  };
  
  const buttonStyle = {
    padding: "12px 25px",
    backgroundColor: "#007bff", 
    color: "#ffffff",
    fontWeight: "600",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "1rem",
    transition: "background-color 0.3s, transform 0.2s",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  };
  
  const addItemButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#28a745", 
  };
  
  const deleteButtonStyle = {
    padding: "8px 15px",
    backgroundColor: "#dc3545", 
    color: "#ffffff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.3s",
  };
  
  const historyContainerStyle = { 
    ...cardStyle, 
    marginTop: '25px', 
    backgroundColor: '#f8f9fa',
  }; 


  // --- Render ---

  return (
    <div style={appContainerStyle}>
      
      {/* ⭐️ ADDED: The custom repeating LKS background layer ⭐️ */}
      <RepeatingLKS />

      <div style={cardStyle}> 
        <h2 style={{ color: "#007bff", borderBottom: "1px solid #e0e0e0", paddingBottom: "15px", marginBottom: "20px" }}>
          📝 Invoice Generator
        </h2>

        <InvoiceForm
          name={name}
          email={email}
          setName={setName}
          setEmail={setEmail}
          inputStyle={inputStyle}
        />

        <ItemsList
          items={items}
          setItems={setItems}
          handleChange={handleChange}
          deleteItem={deleteItem}
          addItem={addItem}
          inputStyle={inputStyle}
          buttonStyle={addItemButtonStyle} 
          deleteButtonStyle={deleteButtonStyle} 
        />

        <TotalSummary
          name={name}
          email={email}
          items={items}
          subtotal={subtotal}
          tax={tax}
          grandTotal={grandTotal}
          buttonStyle={buttonStyle}
        />
      </div>

      <button style={{ ...buttonStyle, marginTop: "20px", width: "100%" }} onClick={sendToBackend}>
        Submit Invoice
      </button>

      <InvoiceHistory containerStyle={historyContainerStyle} />
    </div>
  );
}

export default App;