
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

        <div style={{
            maxWidth: "650px",
            margin: "40px auto",
            padding: "30px",
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            boxShadow: "0 4px 15px #0002"
        }}>

            <h2 style={{
                textAlign: "center",
                marginBottom: "25px",
                color: "#171717"
            }}>
                Admin Panel - Add Product
            </h2>

            <form onSubmit={handleSubmit}>

                <label style={labelStyle}>Product Name</label>

                <input
                    style={inputStyle}
                    type="text"
                    name="productName"
                    value={product.productName}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                />

                <label style={labelStyle}>Category</label>

                <select
                    style={inputStyle}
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

                <label style={labelStyle}>Product Image URLs</label>

                <input
                    style={inputStyle}
                    type="text"
                    name="productImg"
                    value={product.productImg}
                    onChange={handleChange}
                    placeholder="Image URL 1, Image URL 2"
                />

                <label style={labelStyle}>Original Price (₹)</label>

                <input
                    style={inputStyle}
                    type="number"
                    name="price"
                    value={product.price}
                    onChange={handleChange}
                    placeholder="Enter original price"
                    min="0.01"
                    step="0.01"
                    required
                />

                <label style={labelStyle}>Discount Price (₹)</label>

                <input
                    style={inputStyle}
                    type="number"
                    name="discountPrice"
                    value={product.discountPrice}
                    onChange={handleChange}
                    placeholder="Enter discount price"
                    min="0"
                    step="0.01"
                />

                <label style={labelStyle}>Description</label>

                <textarea
                    style={{
                        ...inputStyle,
                        height: "100px",
                        resize: "vertical"
                    }}
                    name="description"
                    value={product.description}
                    onChange={handleChange}
                    placeholder="Enter product description"
                />

                <label style={labelStyle}>Available Sizes</label>

                <input
                    style={inputStyle}
                    type="text"
                    name="sizes"
                    value={product.sizes}
                    onChange={handleChange}
                    placeholder="S, M, L, XL"
                />

                <label style={labelStyle}>SKU</label>

                <input
                    style={inputStyle}
                    type="text"
                    name="sku"
                    value={product.sku}
                    onChange={handleChange}
                    placeholder="Enter unique SKU"
                />

                <label style={labelStyle}>Stock Quantity</label>

                <input
                    style={inputStyle}
                    type="number"
                    name="stock"
                    value={product.stock}
                    onChange={handleChange}
                    placeholder="Enter stock quantity"
                    min="0"
                    step="1"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "14px",
                        backgroundColor: loading ? "#777" : "#171717",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        fontSize: "16px",
                        cursor: loading ? "not-allowed" : "pointer",
                        fontWeight: "bold"
                    }}
                >
                    {loading ? "Adding Product..." : "Add Product"}
                </button>

            </form>

            {message && (

                <p style={{
                    textAlign: "center",
                    marginTop: "20px",
                    color: message.startsWith("Error") ? "red" : "green",
                    fontWeight: "bold"
                }}>
                    {message}
                </p>

            )}

        </div>
    );
}

export default AdminPanel;
