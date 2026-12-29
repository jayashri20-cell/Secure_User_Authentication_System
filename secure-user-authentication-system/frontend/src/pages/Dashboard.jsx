
import React from "react";

export default function Dashboard({ user }) {
  return (
    <section className="dashboard">
      <div className="eyebrow">YOUR ACCOUNT</div>

      <h1>Welcome, {user.name}!</h1>

      <p className="muted">
        You have successfully logged in to your secure dashboard.
      </p>

      <div className="info-grid">
        <article className="info-card">
          <span>Full name</span>
          <strong>{user.name}</strong>
        </article>

        <article className="info-card">
          <span>Email address</span>
          <strong>{user.email}</strong>
        </article>

        <article className="info-card">
          <span>Account role</span>
          <strong>{user.role}</strong>
        </article>

        <article className="info-card">
          <span>Authentication</span>
          <strong>JWT session</strong>
        </article>
      </div>

      <p className="security-note">
        Your password is stored as a secure hash
        and is never displayed here.
      </p>
    </section>
  );
}
