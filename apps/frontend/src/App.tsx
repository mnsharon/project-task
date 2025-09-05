import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Survey from "./pages/Survey";
import Review from "./pages/Review";
import { getAccess, setAuthOnLoad } from "./lib/auth";

function PrivateRoute({ children }: { children: JSX.Element }) {
  const token = getAccess();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  useEffect(() => { setAuthOnLoad(); }, []);
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/survey" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/survey" element={<PrivateRoute><Survey /></PrivateRoute>} />
      <Route path="/review" element={<PrivateRoute><Review /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
