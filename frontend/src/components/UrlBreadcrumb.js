import React from "react";
import { useLocation } from "react-router-dom";
import "./urlBreadcrumb.css";

function UrlBreadcrumb() {
  const location = useLocation();

  const getPageName = (path) => {
    const routes = {
      "/": "Dashboard",
      "/dashboard": "Dashboard",
      "/masters": "Masters",
      "/attendance": "Attendance",
      "/report": "Report",
      "/timeclaim": "Time Claim",
      "/employees": "Employees",
      "/departments": "Departments",
      "/designations": "Designations",
      "/sections": "Sections",
    };
    return routes[path] || path;
  };

  return (
    <div className="url-breadcrumb">
      <span className="breadcrumb-text">
        📍 {getPageName(location.pathname)}
      </span>
      <span className="breadcrumb-url">{location.pathname}</span>
    </div>
  );
}

export default UrlBreadcrumb;
