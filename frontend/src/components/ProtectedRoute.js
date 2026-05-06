import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getAuthUser } from "../utils/auth";

export function ProtectedRoute() {
  const user = getAuthUser();
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function AdminRoute({ children }) {
  const user = getAuthUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}
