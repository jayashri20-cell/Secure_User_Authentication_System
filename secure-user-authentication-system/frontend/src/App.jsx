
import React, { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from "react-router-dom";

import api from "./api";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Check existing login session
  useEffect(() => {
    api.get("/auth/me")
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Logout function
  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    }

    setUser(null);
    navigate("/login");
  }

  return (
    <div className="app-shell">

      {/* Navigation Bar */}
      <header className="topbar">

        <Link className="brand" to="/">
          SecureAuth
        </Link>

        <nav>
          {user ? (
            <button
              className="nav-button"
              onClick={logout}
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>

      </header>

      {/* Main Content */}
      <main>

        <Routes>

          <Route
            path="/"
            element={
              <Navigate
                to={user ? "/dashboard" : "/login"}
                replace
              />
            }
          />

          <Route
            path="/login"
            element={
              <Login setUser={setUser} />
            }
          />

          <Route
            path="/register"
            element={
              <Register setUser={setUser} />
            }
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                user={user}
                loading={loading}
              >
                <Dashboard user={user} />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <h2 className="center">
                Page not found
              </h2>
            }
          />

        </Routes>

      </main>

      {/* Footer */}
      <footer>
        Secure User Authentication System
        <br />
        Learning Project
      </footer>

    </div>
  );
}
