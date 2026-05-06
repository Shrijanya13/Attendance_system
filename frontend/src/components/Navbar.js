import React from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { clearAuthUser, getAuthUser } from "../utils/auth";
import { FaBars, FaTimes } from "react-icons/fa";
// import UrlBreadcrumb from "./UrlBreadcrumb";
import "./navbar.css";

function Navbar({ isAdmin, isSidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const user = getAuthUser();
  const isAdminUser = isAdmin ?? user?.role === "admin";

  const handleLogout = () => {
    clearAuthUser();
    navigate("/login", { replace: true });
  };

  return (
    <div className="navbar">
      <div className="nav-left">
        {isAdminUser ? (
          <button
            type="button"
            className="nav-menu-btn"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
          >
            {isSidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        ) : null}

        <div className="nav-logo">
          Attendance System
        </div>
      </div>

      {/* <UrlBreadcrumb /> */}

      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        {!isAdminUser ? <Link to="/attendance">Attendance</Link> : null}
        <Link to="/time-claim">Time Claim</Link>
        {isAdminUser ? <Link to="/masters">Masters</Link> : null}
        {isAdminUser ? <Link to="/attendance">Attendance</Link> : null}
        {isAdminUser ? <Link to="/report">Report</Link> : null}
        {isAdminUser ? <Link to="/analysis">Analysis</Link> : null}
      </div>

      <div className="nav-user-actions">
        <span className="nav-user-chip">{user?.name || "User"}</span>
        <button className="nav-logout-btn" onClick={handleLogout}>Logout</button>
      </div>

    </div>
  );
}

export default Navbar;
