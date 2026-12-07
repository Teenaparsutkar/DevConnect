
import { useQuery } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import api from "../api/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoading, isError } = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.data.user;
    },
    retry: false,
  });

  if (isLoading) {
    return <div>Checking authentication...</div>;
  }

  if (isError) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
