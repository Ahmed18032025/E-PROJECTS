import { useParams } from "react-router-dom";
import { MyProduct } from "./MyProduct";

export const Product = () => {

    const { category } = useParams();

    const { products, loading, error } = MyProduct(category);

    if (loading) return <h2>Loading products...</h2>;

    if (error) return <h2>{error}</h2>;

    return (
        <div style={{ padding: "20px" }}>

            <h1>
                {category.charAt(0).toUpperCase() + category.slice(1)}
                's Collection
            </h1>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px"
            }}>

                {products.map((item) => (

                    <div key={item.id} style={{
                        border: "1px solid #ddd",
                        padding: "15px",
                        borderRadius: "8px"
                    }}>

                        <img
                            src={item.productImg}
                            alt={item.productName}
                            style={{
                                width: "100%",
                                height: "250px",
                                objectFit: "cover"
                            }}
                        />

                        <h3>{item.productName}</h3>

                        <h3>
                            ₹{item.discountPrice ?? item.price}
                        </h3>

                        <p>{item.description}</p>

                    </div>

                ))}

            </div>

        </div>
    );
};