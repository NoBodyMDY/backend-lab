
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();

app.use(cors());
app.use(express.json());

// Database Connection
const db = new Database("database.db");

// Create Table
db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL
    )
`);

// CREATE - Add Product
app.post("/api/products", (req, res) => {

    const { name, price } = req.body;

    if (
        typeof name !== "string" ||
        !name.trim() ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        return res.status(400).json({
            status: "error",
            message: "Invalid product data"
        });
    }

    const result = db.prepare(`
        INSERT INTO products (name, price)
        VALUES (?, ?)
    `).run(name.trim(), price);

    res.json({
        status: "success",
        message: "Product saved!",
        id: result.lastInsertRowid
    });
});

// READ - Get Products
app.get("/api/products", (req, res) => {

    const products = db.prepare(`
        SELECT * FROM products ORDER BY id DESC
    `).all();

    res.json({
        status: "success",
        products: products
    });
});

// UPDATE - Edit Product
app.put("/api/products/:id", (req, res) => {

    const id = Number(req.params.id);
    const { name, price } = req.body;

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        typeof name !== "string" ||
        !name.trim() ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        return res.status(400).json({
            status: "error",
            message: "Invalid product data"
        });
    }

    const result = db.prepare(`
        UPDATE products
        SET name = ?, price = ?
        WHERE id = ?
    `).run(name.trim(), price, id);

    if (result.changes === 0) {
        return res.status(404).json({
            status: "error",
            message: "Product not found"
        });
    }

    res.json({
        status: "success",
        message: "Product updated successfully!"
    });
});

// DELETE - Remove Product
app.delete("/api/products/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            status: "error",
            message: "Invalid product ID"
        });
    }

    const result = db.prepare(`
        DELETE FROM products WHERE id = ?
    `).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            status: "error",
            message: "Product not found"
        });
    }

    res.json({
        status: "success",
        message: "Product deleted successfully!"
    });
});

// Start Server
app.listen(3000, () => {
    console.log("----------------------------");
    console.log("Backend Server Started!");
    console.log("http://localhost:3000");
    console.log("----------------------------");
});
