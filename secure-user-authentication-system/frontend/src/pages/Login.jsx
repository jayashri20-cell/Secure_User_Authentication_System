
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login({ setUser }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  function update(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      const { data } = await api.post("/auth/login", form);

      setUser(data.user);
      navigate("/dashboard");

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">WELCOME BACK</div>

      <h1>Login to your account</h1>

      <p className="muted">
        Enter your details to continue.
      </p>

      <form onSubmit={submit}>
        <label>
          Email address
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={update}
            required
            autoComplete="current-password"
          />
        </label>

        <div className="right">
          <Link to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        {message && (
          <p className="message error">{message}</p>
        )}

        <button className="primary" disabled={busy}>
          {busy ? "Please wait..." : "Login"}
        </button>
      </form>

      <p className="switch">
        Don't have an account?{" "}
        <Link to="/register">Create account</Link>
      </p>
    </section>
  );
}
