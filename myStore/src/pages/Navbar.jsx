
import { Route, Routes } from "react-router-dom";

// import { Men } from "./Men.jsx";
// import { Women } from "./Women.jsx";
// import { Kids } from "./Kids.jsx";

import Login from "./Login.jsx";
import SignUp from "./SignUp.jsx";
import Collection from "./collection.jsx";
import AdminLogin from "./AdminLogin.jsx";
import { Product } from "./product.jsx";

import AdminPanel from "../../components/AdminPanel.jsx";

function Navbar() {

    return (
        <Routes>

            {/* Dynamic Product Routes */}
            <Route path="/:category" element={<Product />} />

            {/* Existing Routes */}
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/" element={<Collection />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/adminLogin" element={<AdminLogin />} />

        </Routes>
    );
}

export default Navbar;
