"use client";

import Link from "next/link";

interface AuthErrorBannerProps {
  message: string | null;
}

export default function AuthErrorBanner({ message }: AuthErrorBannerProps) {
  if (!message) return null;

  const isAuthError =
    message.toLowerCase().includes("credentials") ||
    message.toLowerCase().includes("token") ||
    message.toLowerCase().includes("unauthorized") ||
    message.toLowerCase().includes("authenticated") ||
    message.toLowerCase().includes("not logged in");

  if (!isAuthError) {
    return (
      <div className="alert-banner alert-warning" style={{ marginBottom: "20px" }}>
        <span>⚠️</span> {message}
      </div>
    );
  }

  return (
    <div className="alert-banner alert-warning" style={{ 
      marginBottom: "20px", 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center",
      padding: "16px 20px",
      borderRadius: "12px",
      background: "rgba(245, 158, 11, 0.1)",
      border: "1px solid rgba(245, 158, 11, 0.2)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ fontSize: "20px" }}>🛡️</span>
        <div>
          <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>Authentication Required</div>
          <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{message}</div>
        </div>
      </div>
      <Link href="/login" className="btn btn-sm btn-primary" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
        Sign In
      </Link>
    </div>
  );
}
