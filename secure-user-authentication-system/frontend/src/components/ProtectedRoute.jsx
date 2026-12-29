
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  user,
  loading,
  children
}) {
  if (loading) {
    return (
      <p className="center">
        Checking your session...
      </p>
    );
  }

  return user
    ? children
    : <Navigate to="/login" replace />;
}
