import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (allowedRoles && !allowedRoles.includes(role)) {
        console.log(`[SECURITY] Access Denied. User role '${role}' is not in allowed roles: ${allowedRoles}. Redirecting to landing page...`);
        return <Navigate to="/" />;
    }

    return children;
};

export default ProtectedRoute;