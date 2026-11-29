
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until authentication check is complete
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white">
        <p className="text-lg">Loading PennyWise...</p>
      </div>
    );
  }

  // Redirect users who aren't logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow authenticated users to continue
  return <Outlet />;
}

export default ProtectedRoute;
