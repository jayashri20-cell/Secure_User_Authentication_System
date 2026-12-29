
import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);

  async function requestOtp(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    try {
      const { data } = await api.post(
        "/auth/forgot-password",
        { email }
      );

      setMessage(data.message);
      setStep(2);

    } catch (err) {
      setError(
        err.response?.data?.message || "Could not request OTP."
      );
    } finally {
      setBusy(false);
    }
  }

  async function reset(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    try {
      const { data } = await api.post(
        "/auth/reset-password",
        {
          email,
          otp,
          newPassword
        }
      );

      setMessage(data.message);
      setStep(3);

    } catch (err) {
      setError(
        err.response?.data?.message || "Could not reset password."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-card">
      <div className="eyebrow">ACCOUNT RECOVERY</div>

      <h1>Forgot password?</h1>

      {step === 1 && (
        <form onSubmit={requestOtp}>
          <p className="muted">
            Enter your registered email to request a reset code.
          </p>

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          {error && (
            <p className="message error">{error}</p>
          )}

          <button className="primary" disabled={busy}>
            {busy ? "Sending..." : "Send OTP"}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={reset}>
          <p className="muted">
            Enter the OTP sent to your email.
          </p>

          <label>
            6-digit OTP
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength="6"
              required
            />
          </label>

          <label>
            New password
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength="8"
              required
            />
          </label>

          {error && (
            <p className="message error">{error}</p>
          )}

          <button className="primary" disabled={busy}>
            {busy ? "Resetting..." : "Reset password"}
          </button>
        </form>
      )}

      {step === 3 && (
        <p className="message success">{message}</p>
      )}

      {message && step !== 3 && (
        <p className="message success">{message}</p>
      )}

      <p className="switch">
        <Link to="/login">Back to login</Link>
      </p>
    </section>
  );
}
