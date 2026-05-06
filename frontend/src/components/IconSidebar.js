import React from "react";
import { NavLink } from "react-router-dom";
import "./iconSidebar.css";

import {
  FaClock,
  FaHome,
  FaUsers,
  FaFileAlt,
  FaUser,
  FaCog,
  FaChartBar,
} from "react-icons/fa";

export default function IconSidebar({ isOpen }) {
  return (
    <div className={`icon-sidebar ${isOpen ? "is-open" : ""}`}>
      <div className="icon-sidebar-main">
        <NavLink to="/dashboard">
          <FaClock />
        </NavLink>

        <NavLink to="/masters">
          <FaHome />
        </NavLink>

        <NavLink to="/attendance">
          <FaUsers />
        </NavLink>

        <NavLink to="/report">
          <FaFileAlt />
        </NavLink>

        <NavLink to="/analysis">
          <FaChartBar />
        </NavLink>
      </div>

      <div className="icon-sidebar-bottom">
        <NavLink to="/profile">
          <FaUser />
        </NavLink>

        <NavLink to="/settings">
          <FaCog />
        </NavLink>
      </div>
    </div>
  );
}
