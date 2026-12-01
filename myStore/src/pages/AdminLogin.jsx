
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api.js";

function AdminLogin() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!email || !password) {
            setError("Please enter email and password");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/admin/login`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to log in");
            }

            navigate("/admin", { replace: true });
        } catch (loginError) {
            setError(loginError.message || "Unable to connect to the server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>

            <div style={styles.card}>

                <div style={styles.logo}>
                    <h2>ADMIN PANEL</h2>
                    <p>Welcome back, Admin!</p>
                </div>

                <form onSubmit={handleLogin}>

                    <label style={styles.label}>
                        Email Address
                    </label>

                    <input
                        type="email"
                        placeholder="admin@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        required
                    />

                    <label style={styles.label}>
                        Password
                    </label>

                    <div style={styles.passwordBox}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.passwordInput}
                            required
                        />

                        <span
                            onClick={() => setShowPassword(!showPassword)}
                            style={styles.showPassword}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </span>
                    </div>

                    <div style={styles.options}>
                        <label>
                            <input type="checkbox" />
                            Remember me
                        </label>

                        <a href="/forgot-password">
                            Forgot Password?
                        </a>
                    </div>

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? "Logging in..." : "Login to Dashboard"}
                    </button>

                </form>

                {error && <p role="alert" style={styles.error}>{error}</p>}

                <p style={styles.footer}>
                    © 2026 Admin Dashboard. All Rights Reserved.
                </p>

            </div>

        </div>
    );
}

const styles = {

    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#eef2f7",
        fontFamily: "Arial"
    },

    card: {
        width: "360px",
        padding: "35px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 5px 25px rgba(0,0,0,0.1)"
    },

    logo: {
        textAlign: "center",
        marginBottom: "30px"
    },

    label: {
        display: "block",
        marginBottom: "8px",
        fontSize: "14px",
        fontWeight: "bold"
    },

    input: {
        width: "100%",
        padding: "12px",
        marginBottom: "20px",
        border: "1px solid #ddd",
        borderRadius: "6px",
        boxSizing: "border-box"
    },

    passwordBox: {
        display: "flex",
        border: "1px solid #ddd",
        borderRadius: "6px",
        marginBottom: "20px",
        alignItems: "center"
    },

    passwordInput: {
        flex: 1,
        minWidth: 0,
        padding: "12px",
        border: "none",
        outline: "none",
        borderRadius: "6px"
    },

    showPassword: {
        padding: "10px",
        cursor: "pointer",
        color: "#2563eb",
        fontSize: "13px"
    },

    options: {
        display: "flex",
        justifyContent: "space-between",
        fontSize: "12px",
        marginBottom: "25px"
    },

    button: {
        width: "100%",
        padding: "13px",
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "15px",
        fontWeight: "bold"
    },

    error: {
        color: "#b91c1c",
        fontSize: "13px",
        marginTop: "15px"
    },

    footer: {
        textAlign: "center",
        fontSize: "11px",
        color: "gray",
        marginTop: "25px"
    }

};

export default AdminLogin;
