
import { useState } from "react";

function SignUp() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSignUp = (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters");
            return;
        }

        alert("Registration Successful!");

        console.log({
            name,
            email,
            password
        });
    };

    return (
        <div style={{
            width: "350px",
            margin: "50px auto",
            padding: "30px",
            boxShadow: "0 0 10px gray",
            borderRadius: "10px",
            fontFamily: "Arial"
        }}>

            <h2 style={{ textAlign: "center" }}>
                Create Account
            </h2>

            <form onSubmit={handleSignUp}>

                <label>Full Name</label>
                <input
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={inputStyle}
                    required
                />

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
                    placeholder="Create password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    required
                />

                <label>Confirm Password</label>
                <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={inputStyle}
                    required
                />

                <button type="submit" style={buttonStyle}>
                    Sign Up
                </button>

            </form>

            <p style={{ textAlign: "center" }}>
                Already have an account? <a href="/login">Login</a>
            </p>

        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "12px",
    margin: "8px 0 18px",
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

export default SignUp;
