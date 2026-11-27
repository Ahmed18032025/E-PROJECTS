
import { useState } from "react";
import { API_URL } from "../src/services/api.js";

function AdminPanel() {

    const initialProduct = {
        productName: "",
        category: "T-Shirts",
        productImg: "",
        price: "",
        discountPrice: "",
        description: "",
        sizes: "S, M, L, XL, XXL",
        sku: "",
        stock: ""
    };

    const [product, setProduct] = useState(initialProduct);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Submit product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        // Validation
        const price = Number(product.price);
        const discountPrice = product.discountPrice === ""
            ? null
            : Number(product.discountPrice);

        const stock = Number(product.stock);

        if (!product.productName.trim()) {
            setMessage("Error: Product name is required.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            setMessage("Error: Enter a valid original price.");
            return;
        }

        if (
            discountPrice !== null &&
            (!Number.isFinite(discountPrice) ||
                discountPrice < 0 ||
                discountPrice > price)
        ) {
            setMessage("Error: Discount price must be between 0 and original price.");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            setMessage("Error: Enter a valid stock quantity.");
            return;
        }

        const productData = {
            ...product,

            productName: product.productName.trim(),

            productImg: product.productImg
                .split(",")
                .map(url => url.trim())
                .filter(Boolean),

            sizes: product.sizes
                .split(",")
                .map(size => size.trim())
                .filter(Boolean),

            price,
            discountPrice,
            stock
        };

        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/products/men`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(productData)
                }
            );

            // Safely read API response
            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || `Server Error: ${response.status}`
                );
            }

            setMessage(
                "Product Added Successfully! ID: " +
                (data.productId ?? "Created")
            );

            // Reset form
            setProduct({ ...initialProduct });

        } catch (error) {

            setMessage(
                "Error: " + error.message
            );

        } finally {

            setLoading(false);

        }
    };

    // Common input styling
    const inputStyle = {
        width: "100%",
        padding: "12px",
        marginTop: "6px",
        marginBottom: "15px",
        border: "1px solid #ccc",
        borderRadius: "6px",
        boxSizing: "border-box",
        fontSize: "15px",
        outline: "none"
    };

    const labelStyle = {
        fontWeight: "600",
        fontSize: "14px"
    };

  
return (
    <div>
        <h2>Admin Panel - Add Product</h2>

        <form onSubmit={handleSubmit}>

            <label>Product Name</label>
            <input
                type="text"
                name="productName"
                value={product.productName}
                onChange={handleChange}
                required
            />

            <br /><br />

            <label>Category</label>
            <select
                name="category"
                value={product.category}
                onChange={handleChange}
            >
                <option>T-Shirts</option>
                <option>Shirts</option>
                <option>Jeans</option>
                <option>Trousers</option>
                <option>Jackets</option>
            </select>

            <br /><br />

            <label>Product Image URLs</label>
            <input
                type="text"
                name="productImg"
                value={product.productImg}
                onChange={handleChange}
            />

            <br /><br />

            <label>Original Price</label>
            <input
                type="number"
                name="price"
                value={product.price}
                onChange={handleChange}
                required
            />

            <br /><br />

            <label>Discount Price</label>
            <input
                type="number"
                name="discountPrice"
                value={product.discountPrice}
                onChange={handleChange}
            />

            <br /><br />

            <label>Description</label>
            <textarea
                name="description"
                value={product.description}
                onChange={handleChange}
            />

            <br /><br />

            <label>Available Sizes</label>
            <input
                type="text"
                name="sizes"
                value={product.sizes}
                onChange={handleChange}
            />

            <br /><br />

            <label>SKU</label>
            <input
                type="text"
                name="sku"
                value={product.sku}
                onChange={handleChange}
            />

            <br /><br />

            <label>Stock Quantity</label>
            <input
                type="number"
                name="stock"
                value={product.stock}
                onChange={handleChange}
                min="0"
                required
            />

            <br /><br />

            <button type="submit" disabled={loading}>
                {loading ? "Adding Product..." : "Add Product"}
            </button>

        </form>

        {message && <p>{message}</p>}
    </div>
);}

export default AdminPanel;