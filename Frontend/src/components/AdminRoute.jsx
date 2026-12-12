import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import api from "../api/axios";

function AdminRoute({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");

    if (!accessToken) {
      setStatus("unauthenticated");
      return;
    }

    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const response = await api.get("profile/");

        if (!isMounted) return;

        if (response.data.is_staff || response.data.is_superuser) {
          setStatus("allowed");
        } else {
          setStatus("forbidden");
        }
      } catch (error) {
        if (!isMounted) return;

        console.error("Admin verification failed:", error);
        setStatus("error");
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 text-sm text-gray-500">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "forbidden") {
    return <Navigate to="/" replace />;
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            Unable to verify access
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please check your connection and try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-black px-5 py-2.5 text-sm text-white hover:bg-gray-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return children;
}

export default AdminRoute;
