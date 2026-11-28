
import { useState } from "react";
// import { API_URL } from "../services/api.js";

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

        const price = Number(product.price);

        const discountPrice =
            product.discountPrice === ""
                ? null
                : Number(product.discountPrice);

        const stock = Number(product.stock);

        // Validation
        if (!product.productName.trim()) {
            setMessage("Product name is required.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            setMessage("Enter a valid original price.");
            return;
        }

        if (
            discountPrice !== null &&
            (
                !Number.isFinite(discountPrice) ||
                discountPrice < 0 ||
                discountPrice > price
            )
        ) {
            setMessage("Invalid discount price.");
            return;
        }

        if (!Number.isInteger(stock) || stock < 0) {
            setMessage("Enter a valid stock quantity.");
            return;
        }

        if (product.sku.trim().length > 100) {
            setMessage("SKU cannot exceed 100 characters.");
            return;
        }

        // Prepare product data
        const productData = {

            productName: product.productName.trim(),

            category: product.category,

            productImg: product.productImg
                .split(",")
                .map(url => url.trim())
                .filter(Boolean),

            price,

            discountPrice,

            description: product.description.trim(),

            sizes: product.sizes
                .split(",")
                .map(size => size.trim())
                .filter(Boolean),

            sku: product.sku.trim() || null,

            stock

        };

        setLoading(true);

        try {

            const response = await fetch(
                `${API_URL}/api/products/men`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(productData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || `HTTP Error ${response.status}`
                );
            }

            setMessage(
                `Product Added Successfully! ID: ${data.productId}`
            );

            setProduct({ ...initialProduct });

        } catch (error) {

            console.error("Product Error:", error);

            setMessage("Error: " + error.message);

        } finally {

            setLoading(false);

        }

    };

    return (

        <div style={{ maxWidth: "600px", margin: "30px auto" }}>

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

                <label>Product Image URLs (comma separated)</label>

                <input
                    type="text"
                    name="productImg"
                    value={product.productImg}
                    onChange={handleChange}
                    placeholder="URL1, URL2, URL3"
                />

                <br /><br />

                <label>Original Price</label>

                <input
                    type="number"
                    name="price"
                    value={product.price}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                />

                <br /><br />

                <label>Discount Price</label>

                <input
                    type="number"
                    name="discountPrice"
                    value={product.discountPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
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
                    step="1"
                    required
                />

                <br /><br />

                <button type="submit" disabled={loading}>

                    {loading
                        ? "Adding Product..."
                        : "Add Product"
                    }

                </button>

            </form>

            {message && (
                <p style={{
                    marginTop: "20px",
                    color: message.startsWith("Error")
                        ? "red"
                        : "green"
                }}>
                    {message}
                </p>
            )}

        </div>

    );

}

export default AdminPanel;
