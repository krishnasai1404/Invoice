// const express = require("express");
// const cors = require("cors");
// const fs = require("fs");
// const path = require("path");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // 🔖 Path to save invoices
// const invoicesPath = path.join(__dirname, "data", "invoices.json");

// // ✅ Save invoice to file
// app.post("/save-invoice", (req, res) => {
//   const invoiceData = req.body;

//   fs.readFile(invoicesPath, "utf8", (err, existingData) => {
//     let invoices = [];
//     if (!err && existingData) {
//       try {
//         invoices = JSON.parse(existingData);
//       } catch (parseErr) {
//         console.error("Error parsing JSON:", parseErr);
//       }
//     }

//     invoices.push(invoiceData);

//     fs.writeFile(invoicesPath, JSON.stringify(invoices, null, 2), (writeErr) => {
//       if (writeErr) {
//         console.error("Error saving invoice:", writeErr);
//         return res.status(500).json({ message: "Failed to save invoice" });
//       }

//       console.log("✅ Invoice saved:", invoiceData);
//       res.status(200).json({ message: "Invoice saved successfully" });
//     });
//   });
// });

// // ✅ Retrieve all saved invoices
// app.get("/all-invoices", (req, res) => {
//   fs.readFile(invoicesPath, "utf8", (err, data) => {
//     if (err) {
//       console.error("Error reading invoices:", err);
//       return res.status(500).json({ message: "Could not read invoices" });
//     }

//     try {
//       const invoices = JSON.parse(data);
//       res.status(200).json(invoices);
//     } catch (parseErr) {
//       console.error("JSON parse error:", parseErr);
//       res.status(500).json({ message: "Invalid invoice data" });
//     }
//   });
// });

// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`✅ Server running at http://localhost:${PORT}`);
// });
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Ensure 'data' folder exists
const dbFolder = path.join(__dirname, "data");
if (!fs.existsSync(dbFolder)) fs.mkdirSync(dbFolder);

// ✅ Create DB file in 'data/invoices.db'
const db = new sqlite3.Database(path.join(dbFolder, "invoices.db"), (err) => {
  if (err) return console.error("DB connection error:", err);
  console.log("✅ Connected to SQLite");
});

// ✅ Create tables if not exist
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER,
      description TEXT,
      price REAL,
      qty INTEGER,
      total REAL,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id)
    )
  `);
});

// ✅ Save invoice to SQLite
app.post("/save-invoice", (req, res) => {
  const { name, email, items } = req.body;

  db.run("INSERT INTO invoices (name, email) VALUES (?, ?)", [name, email], function (err) {
    if (err) {
      console.error("Error inserting invoice:", err);
      return res.status(500).json({ message: "Failed to save invoice" });
    }

    const invoiceId = this.lastID;
    const stmt = db.prepare("INSERT INTO items (invoice_id, description, price, qty, total) VALUES (?, ?, ?, ?, ?)");

    items.forEach(item => {
      stmt.run(invoiceId, item.desc, item.price, item.qty, item.total);
    });

    stmt.finalize();

    res.status(200).json({ message: "Invoice saved to SQLite successfully" });
  });
});

// ✅ Get all invoices with items
app.get("/all-invoices", (req, res) => {
  const query = `
    SELECT i.id AS invoice_id, i.name, i.email,
           it.description, it.price, it.qty, it.total
    FROM invoices i
    LEFT JOIN items it ON i.id = it.invoice_id
    ORDER BY i.id DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Error fetching invoices:", err);
      return res.status(500).json({ message: "Could not retrieve invoices" });
    }

    const invoiceMap = {};

    rows.forEach(row => {
      const id = row.invoice_id;
      if (!invoiceMap[id]) {
        invoiceMap[id] = {
          name: row.name,
          email: row.email,
          items: []
        };
      }
      invoiceMap[id].items.push({
        desc: row.description,
        price: row.price,
        qty: row.qty,
        total: row.total
      });
    });

    const invoices = Object.values(invoiceMap);
    res.status(200).json(invoices);
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
