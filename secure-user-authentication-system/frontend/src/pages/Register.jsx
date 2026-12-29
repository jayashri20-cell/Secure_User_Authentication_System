
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Register({ setUser }) {
  const [form, setForm] = useState({
    name: "",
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
      const { data } = await api.post("/auth/register", form);

      setUser(data.user);
      navigate("/dashboard");

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">GET STARTED</div>

      <h1>Create an account</h1>

      <p className="muted">
        Register to access your secure dashboard.
      </p>

      <form onSubmit={submit}>
        <label>
          Full name
          <input
            name="name"
            value={form.name}
            onChange={update}
            required
            minLength="2"
            autoComplete="name"
          />
        </label>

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
            minLength="8"
            autoComplete="new-password"
          />
          <small>Use at least 8 characters.</small>
        </label>

        {message && (
          <p className="message error">{message}</p>
        )}

        <button className="primary" disabled={busy}>
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>

      <p className="switch">
        Already registered?{" "}
        <Link to="/login">Login</Link>
      </p>
    </section>
  );
}
