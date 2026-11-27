
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

const app = express();

const collections = ["men", "women", "kids", "boys"];

app.use(cors());
app.use(express.json());


// ==================================
// DATABASE CONNECTION POOLS
// ==================================

// USERS DATABASE
const userDB = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "12345678",
    database: "users",
    connectionLimit: 10
});

// ADMIN DATABASE
const adminDB = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "12345678",
    database: "admin",
    connectionLimit: 10
});

// 2026 DATABASE
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "12345678",
    database: "2026",
    connectionLimit: 10
});


// ==================================
// CHECK DATABASE CONNECTIONS
// ==================================

async function connectToDatabase() {

    try {

        await userDB.query("SELECT 1");
        await adminDB.query("SELECT 1");
        await db.query("SELECT 1");

        console.log("Users Database Connected");
        console.log("Admin Database Connected");
        console.log("2026 Database Connected");

    } catch (error) {

        console.error("Database Connection Failed:", error.message);
        process.exit(1);

    }
}


// ==================================
// USER LOGIN API
// ==================================

app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields"
            });
        }

        const [rows] = await userDB.execute(
            "SELECT * FROM users WHERE email = ? AND password = ?",
            [email, password]
        );

        if (rows.length > 0) {

            return res.json({
                success: true,
                message: "Login Successful",
                user: {
                    email: rows[0].email
                }
            });

        } else {

            return res.json({
                success: false,
                message: "Invalid Email or Password"
            });

        }

    } catch (error) {

        console.log("Login Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

});


// ==================================
// PARSE LIST FUNCTION
// ==================================

function parseList(value) {

    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }

    if (typeof value !== "string" || !value.trim()) {
        return [];
    }

    try {

        const parsed = JSON.parse(value);

        if (Array.isArray(parsed)) {
            return parsed.map((item) => String(item).trim()).filter(Boolean);
        }

    } catch {
        // Existing rows may store comma-separated values.
    }

    return value.split(",").map((item) => item.trim()).filter(Boolean);
}


// ==================================
// FORMAT PRODUCT FUNCTION
// ==================================

function formatProduct(product) {

    return {
        ...product,
        productImg: parseList(product.productImg)[0] || "",
        sizes: parseList(product.sizes)
    };

}


// ==================================
// FETCH PRODUCTS FUNCTION
// ==================================

async function fetchProducts(collection, res, raw = false) {

    if (!collections.includes(collection)) {

        return res.status(404).json({
            success: false,
            message: "Collection not found"
        });

    }

    try {

        const [rows] = await db.query(
            `SELECT * FROM \`${collection}\` ORDER BY id DESC`
        );

        const products = rows.map(formatProduct);

        return res.json(
            raw ? products : { success: true, collection, products }
        );

    } catch (error) {

        console.error(`Failed to fetch products from ${collection}:`, error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch products"
        });

    }

}


// ==================================
// GET PRODUCT APIs
// ==================================

app.get("/men", (req, res) =>
    fetchProducts("men", res, true)
);

app.get("/women", (req, res) =>
    fetchProducts("women", res, true)
);

app.get("/api/products/:collection", (req, res) =>
    fetchProducts(req.params.collection.toLowerCase(), res)
);


// ==================================
// ADD PRODUCT API
// ==================================

app.post("/api/products/:collection", async (req, res) => {

    const collection = req.params.collection.toLowerCase();

    if (!collections.includes(collection)) {

        return res.status(404).json({
            success: false,
            message: "Collection not found"
        });

    }

    const {
        productName,
        category,
        productImg,
        price,
        discountPrice,
        description,
        sizes,
        sku,
        stock
    } = req.body;

    const parsedPrice = Number(price);

    const parsedDiscountPrice =
        discountPrice === undefined || discountPrice === null || discountPrice === ""
            ? null
            : Number(discountPrice);

    const parsedStock = stock === undefined || stock === "" ? 0 : Number(stock);

    if (
        typeof productName !== "string" || !productName.trim() ||
        !Number.isFinite(parsedPrice) || parsedPrice < 0 ||
        (parsedDiscountPrice !== null &&
            (!Number.isFinite(parsedDiscountPrice) || parsedDiscountPrice < 0)) ||
        !Number.isInteger(parsedStock) || parsedStock < 0
    ) {

        return res.status(400).json({
            success: false,
            message: "Enter a product name, valid prices, and a non-negative whole-number stock quantity"
        });

    }

    const images = parseList(productImg);
    const availableSizes = parseList(sizes);

    try {

        const [result] = await db.execute(
            `INSERT INTO \`${collection}\`
            (productName, category, productImg, price, discountPrice,
            description, sizes, sku, stock)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                productName.trim(),
                typeof category === "string" ? category.trim() : "",
                JSON.stringify(images[0] || ""),
                parsedPrice,
                parsedDiscountPrice,
                typeof description === "string" ? description.trim() : "",
                JSON.stringify(availableSizes),
                typeof sku === "string" ? sku.trim() : "",
                parsedStock
            ]
        );

        return res.status(201).json({
            success: true,
            productId: result.insertId
        });

    } catch (error) {

        console.error(`Failed to add product to ${collection}:`, error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to add product"
        });

    }

});


// ==================================
// START SERVER
// ==================================

async function startServer() {

    await connectToDatabase();

    app.listen(5000, () => {
        console.log("Server running at http://localhost:5000");
    });

}

startServer();
