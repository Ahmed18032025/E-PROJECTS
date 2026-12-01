const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const session = require("express-session");

const app = express();

const PORT = 5000;

const collections = ["men", "women", "kids", "boys"];
const sessionSecret = "local-development-session-secret";

// ==================================
// MIDDLEWARE
// ==================================

const corsOptions = {
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json({ limit: "2mb" }));
app.use(session({
    name: "admin.sid",
    secret: sessionSecret,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 8 * 60 * 60 * 1000
    }
}));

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

// PRODUCTS DATABASE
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

        console.error(
            "Database Connection Failed:",
            error.message
        );

        process.exit(1);

    }

}

// ==================================
// HEALTH CHECK
// ==================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Express Server Running"
    });

});

// ==================================
// ADMIN SESSION APIs
// ==================================

app.post("/api/admin/login", async (req, res, next) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {

            return res.status(400).json({
                success: false,
                message: "Please enter your email and password"
            });

        }

        const [rows] = await adminDB.execute(
            "SELECT id, email, role FROM admins WHERE email = ? AND password = ?",
            [email.trim(), password]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

    

        req.session.admin = {
            id: rows[0].id,
            email: rows[0].email,
            role: rows[0].role
        };

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve();
            });
        });

        return res.json({
            success: true,
            message: "Login successful",
            admin: req.session.admin
        });

    } catch (error) {
        return next(error);
    }

});

app.get("/api/admin/session", (req, res) => {

    if (!req.session.admin) {
        return res.status(401).json({
            success: false,
            message: "Admin login required"
        });
    }

    return res.json({
        success: true,
        admin: req.session.admin
    });

});

app.post("/api/admin/logout", (req, res, next) => {

    req.session.destroy(error => {
        if (error) {
            return next(error);
        }

        res.clearCookie("admin.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false
        });

        return res.json({
            success: true,
            message: "Logged out"
        });
    });

});

function requireAdmin(req, res, next) {

    if (!req.session.admin) {
        return res.status(401).json({
            success: false,
            message: "Admin login required"
        });
    }

    return next();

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

        }

        return res.status(401).json({

            success: false,

            message: "Invalid Email or Password"

        });

    } catch (error) {

        console.error("Login Error:", error.message);

        return res.status(500).json({

            success: false,

            message: "Login Server Error"

        });

    }

});

// ==================================
// PARSE LIST FUNCTION
// ==================================

function parseList(value) {

    if (Array.isArray(value)) {

        return value
            .map(item => String(item).trim())
            .filter(Boolean);

    }

    if (typeof value !== "string" || !value.trim()) {
        return [];
    }

    try {

        const parsed = JSON.parse(value);

        if (Array.isArray(parsed)) {

            return parsed
                .map(item => String(item).trim())
                .filter(Boolean);

        }

    } catch {

        // Handle comma-separated values

    }

    return value
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);

}

// ==================================
// FORMAT PRODUCT FUNCTION
// ==================================

function formatProduct(product) {

    return {

        ...product,

        productImg: parseList(product.productImg),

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

            raw
                ? products
                : {
                    success: true,
                    collection,
                    products
                }

        );

    } catch (error) {

        console.error(
            `Fetch Error (${collection}):`,
            error.message
        );

        return res.status(500).json({

            success: false,

            message: "Failed to fetch products"

        });

    }

}

// ==================================
// GET PRODUCT APIs
// ==================================

app.get("/men", (req, res) => {

    fetchProducts("men", res, true);

});

app.get("/women", (req, res) => {

    fetchProducts("women", res, true);

});

app.get("/kids", (req, res) => {

    fetchProducts("kids", res, true);

});

app.get("/boys", (req, res) => {

    fetchProducts("boys", res, true);

});

// Dynamic GET API
app.get("/api/products/:collection", (req, res) => {

    const collection = req.params.collection.toLowerCase();

    fetchProducts(collection, res);

});

// ==================================
// ADD PRODUCT API
// ==================================

app.post("/api/products/:collection", requireAdmin, async (req, res) => {

    const collection = req.params.collection.toLowerCase();

    // Check collection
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

    // ==================================
    // VALIDATION
    // ==================================

    const parsedPrice = Number(price);

    const parsedDiscountPrice =
        discountPrice === undefined ||
        discountPrice === null ||
        discountPrice === ""
            ? null
            : Number(discountPrice);

    const parsedStock =
        stock === undefined || stock === ""
            ? 0
            : Number(stock);

    if (
        typeof productName !== "string" ||
        !productName.trim() ||

        typeof category !== "string" ||
        !category.trim() ||

        !Number.isFinite(parsedPrice) ||
        parsedPrice <= 0 ||

        (
            parsedDiscountPrice !== null &&
            (
                !Number.isFinite(parsedDiscountPrice) ||
                parsedDiscountPrice < 0 ||
                parsedDiscountPrice > parsedPrice
            )
        ) ||

        !Number.isInteger(parsedStock) ||
        parsedStock < 0
    ) {

        return res.status(400).json({

            success: false,

            message: "Invalid product details or price or stock"

        });

    }

    // Check field lengths
    if (
        productName.trim().length > 255 ||
        category.trim().length > 100 ||
        (sku && sku.trim().length > 100)
    ) {

        return res.status(400).json({

            success: false,

            message: "Product name, category or SKU exceeds allowed length"

        });

    }

    // Prepare JSON values
    const images = parseList(productImg);

    const availableSizes = parseList(sizes);

    try {

        // ==================================
        // INSERT INTO MYSQL
        // ==================================

        const [result] = await db.execute(

            `INSERT INTO \`${collection}\`
            (
                productImg,
                category,
                productName,
                price,
                discountPrice,
                description,
                sizes,
                sku,
                stock
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,

            [

                JSON.stringify(images),

                category.trim(),

                productName.trim(),

                parsedPrice,

                parsedDiscountPrice,

                typeof description === "string"
                    ? description.trim()
                    : "",

                JSON.stringify(availableSizes),

                typeof sku === "string" && sku.trim()
                    ? sku.trim()
                    : null,

                parsedStock

            ]

        );

        // ==================================
        // SUCCESS RESPONSE
        // ==================================

        return res.status(201).json({

            success: true,

            message: "Product Added Successfully",

            productId: result.insertId

        });

    } catch (error) {

        console.error("MYSQL INSERT ERROR:", error);

        // Duplicate SKU
        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({

                success: false,

                message: "This SKU already exists. Please use another SKU."

            });

        }

        return res.status(500).json({

            success: false,

            message: error.message

        });

    }

});

// ==================================
// GLOBAL ERROR HANDLER
// ==================================

app.use((err, req, res, next) => {

    console.error("Server Error:", err.message);

    if (err.type === "entity.too.large") {

        return res.status(413).json({
            success: false,
            message: "Request body is too large"
        });

    }

    if (err instanceof SyntaxError && "body" in err) {

        return res.status(400).json({
            success: false,
            message: "Invalid JSON request"
        });

    }

    return res.status(500).json({

        success: false,

        message: "Internal Server Error"

    });

});

// ==================================
// START SERVER
// ==================================

async function startServer() {

    await connectToDatabase();

    app.listen(PORT, () => {

        console.log("--------------------------------");

        console.log(
            `Server running at http://localhost:${PORT}`
        );

        console.log("CORS enabled for Vite frontend");

        console.log("--------------------------------");

    });

}

startServer();
