import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";

export default function RegisterEmployee() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    department_id: "",
    designation: ""
  });

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/departments")
      .then((res) => setDepartments(res.data || []))
      .catch(() => setDepartments([]));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await axios.post("http://localhost:5000/api/auth/register-employee", form);
      setSuccess("Registration successful. Employee can login with password admin123.");
      setTimeout(() => navigate("/login"), 1000);
    } catch (err) {
      const message = err.response?.data?.message || "Registration failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <h1>New Employee Registration</h1>
        <p className="auth-subtitle">Add employee details. Default employee password is admin123.</p>

        <form onSubmit={handleSubmit} className="auth-form auth-grid">
          <div>
            <label>Name</label>
            <input name="name" value={form.name} onChange={handleChange} required />
          </div>

          <div>
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} />
          </div>

          <div>
            <label>Mobile</label>
            <input name="mobile" value={form.mobile} onChange={handleChange} />
          </div>

          <div>
            <label>Designation</label>
            <input name="designation" value={form.designation} onChange={handleChange} />
          </div>

          <div>
            <label>Department</label>
            <select
              name="department_id"
              value={form.department_id}
              onChange={handleChange}
              required
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {error ? <div className="auth-error auth-span-2">{error}</div> : null}
          {success ? <div className="auth-success auth-span-2">{success}</div> : null}

          <button className="auth-span-2" type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register Employee"}
          </button>
        </form>

        <p className="auth-footer">
          Already have account? <Link to="/login">Go to login</Link>
        </p>
      </div>
    </div>
  );
}
