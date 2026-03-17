import React from "react";
import { Navigate } from "react-router-dom";
import { getDefaultRoute, hasAccessToPage } from "../utils/roleConfig";

/**
 * ProtectedRoute Component
 * Handles role-based access control for routes
 */
const ProtectedRoute = ({ children, requiredTab }) => {
  // Get user data from localStorage
  const userData = JSON.parse(localStorage.getItem("userData") || "{}");
  const userRoles = userData.roles || [];

  // If no user data, redirect to login
  if (!userData || userRoles.length === 0) {
    console.warn("ProtectedRoute: No user data found, redirecting to login");
    return <Navigate to="/" replace />;
  }

  // Check if user has access to the required page
  const hasAccess = hasAccessToPage(userRoles, requiredTab);

  if (!hasAccess) {
    console.warn(`ProtectedRoute: Access denied to "${requiredTab}"`);

    // Redirect to user's default route
    const defaultRoute = getDefaultRoute(userRoles);
    return <Navigate to={`/${defaultRoute}`} replace />;
  }

  // User has access, render the component
  return children;
};

export default ProtectedRoute;
