import { useState } from "react";



function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {

        e.preventDefault();

        if (email === "" || password === "") {
            alert("Please fill all fields");
            return;
        }

        try {

            const response = await fetch("http://localhost:5000/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            if (data.success) {

                alert("Login Successful!");

                console.log("Welcome:", data.user.email);

            } else {

                alert(data.message);

            }

        } catch (error) {

            console.log("Login Error:", error.message);

            alert("Server Connection Failed!");

        }

    };

    return (

        <div style={{
            width: "350px",
            margin: "80px auto",
            padding: "30px",
            boxShadow: "0 0 10px gray",
            borderRadius: "10px",
            fontFamily: "Arial"
        }}>

            <h2 style={{ textAlign: "center" }}>
                Login Form
            </h2>

            <form onSubmit={handleLogin}>

                <label>Email Address</label>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                    required
                />

                <label>Password</label>

                <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    required
                />

                <button type="submit" style={buttonStyle}>
                    Login
                </button>

            </form>

        </div>

    );

}

const inputStyle = {

    width: "100%",
    padding: "12px",
    margin: "10px 0 20px",
    boxSizing: "border-box",
    border: "1px solid #ccc",
    borderRadius: "5px"

};

const buttonStyle = {

    width: "100%",
    padding: "12px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"

};

export default Login;