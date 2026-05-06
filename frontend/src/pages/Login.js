import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { setAuthUser, setWelcomeMessage } from "../utils/auth";
import "../styles/auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const localName = String(form.name || "").trim();
      const localPassword = String(form.password || "");

      // Local fallback for default admin to avoid lockout
      if (localName === "admin" && localPassword === "admin123") {
        const user = {
          id: 0,
          name: "admin",
          role: "admin",
          employee_id: null,
          employee_name: "admin"
        };
        setAuthUser(user);
        setWelcomeMessage(`Welcome to Attendance System, ${user.name}`);
        navigate("/dashboard", { replace: true });
        return;
      }

      const res = await axios.post("http://localhost:5000/api/auth/login", form);
      const user = res.data?.user;
      if (!user) throw new Error("Login response missing user");

      setAuthUser(user);
      setWelcomeMessage(`Welcome to Attendance System, ${user.name}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const message = err.response?.data?.message || "Login failed. Please ensure backend is running on port 5000.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Attendance System</h1>
        <p className="auth-subtitle">Sign in with your employee name and password</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
            required
          />

          {error ? <div className="auth-error">{error}</div> : null}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          New employee? <Link to="/register-employee">Add employee</Link>
        </p>
        <p className="auth-footer auth-hint">
          
        </p>
      </div>
    </div>
  );
}
