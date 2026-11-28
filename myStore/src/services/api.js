
export const API_URL = "http://localhost:5000/api";

// Fetch all products
export const fetchProducts = async (collection) => {
    try {
        const response = await fetch(
            `${API_URL}/products/${collection}`
        );

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        return data.products;

    } catch (error) {
        console.error("API Error:", error);
        return [];
    }
};

// Add new product
export const addProduct = async (collection, productData) => {

    try {

        const response = await fetch(
            `${API_URL}/products/${collection}`,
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
            throw new Error(data.message || "Failed to add product");
        }

        return data;

    } catch (error) {

        console.error("Add Product API Error:", error);

        throw error;

    }
};
