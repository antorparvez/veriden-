"use client";
/**
 * @veriden/sdk
 * Drop-in React component for "Sign in with VerIDen"
 * Works with any Next.js / React app.
 */

import React, { useState } from "react";
import {
  generateSigningKeyPair,
  hashPassword,
  generateSalt,
  signChallenge,
  storePrivateKey,
  getPrivateKey,
} from "@veriden/core";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface VerIDenUser {
  id: string;
  email?: string;
  phone?: string;
  name?: string;
  publicKey: string;
}

export interface VerIDenButtonProps {
  serverUrl: string;
  onSuccess: (user: VerIDenUser) => void;
  onError?: (error: Error) => void;
  theme?: "light" | "dark";
  label?: string;
}

// ─── Main Button Component ───────────────────────────────────────────────────

export function VerIDenButton({
  serverUrl,
  onSuccess,
  onError,
  theme = "light",
  label = "Sign in with VerIDen",
}: VerIDenButtonProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "12px 20px",
          borderRadius: "8px",
          border: theme === "light" ? "1px solid #e0e0e0" : "1px solid #333",
          background: theme === "light" ? "#ffffff" : "#1a1a1a",
          color: theme === "light" ? "#111" : "#fff",
          fontFamily: "system-ui, sans-serif",
          fontSize: "15px",
          fontWeight: 500,
          cursor: "pointer",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}
      >
        🔐 {label}
      </button>

      {showModal && (
        <VerIDenModal
          serverUrl={serverUrl}
          onSuccess={(user) => {
            setShowModal(false);
            onSuccess(user);
          }}
          onError={onError}
          onClose={() => setShowModal(false)}
          theme={theme}
        />
      )}
    </>
  );
}

// ─── Modal Component ─────────────────────────────────────────────────────────

function VerIDenModal({
  serverUrl,
  onSuccess,
  onError,
  onClose,
  theme,
}: {
  serverUrl: string;
  onSuccess: (user: VerIDenUser) => void;
  onError?: (error: Error) => void;
  onClose: () => void;
  theme: "light" | "dark";
}) {
  const [tab, setTab] = useState<"passkey" | "email" | "phone">("passkey");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", phone: "", otp: "" });
  const [error, setError] = useState("");

  const bg = theme === "light" ? "#fff" : "#111";
  const text = theme === "light" ? "#111" : "#fff";
  const border = theme === "light" ? "#e0e0e0" : "#333";

  // ── Passkey Login ──────────────────────────────────────────────────────────
  const handlePasskey = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Get challenge from server
      const res = await fetch(`${serverUrl}/api/auth/passkey/challenge`);
      const { challenge, userId } = await res.json();

      // 2. Check if user has a stored private key
      let privateKey = await getPrivateKey(userId);

      if (!privateKey) {
        // New user — generate key pair and register
        const keyPair = await generateSigningKeyPair();
        privateKey = keyPair.privateKey;

        await fetch(`${serverUrl}/api/auth/passkey/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicKey: keyPair.publicKey, challenge }),
        });

        await storePrivateKey(userId, privateKey);
      }

      // 3. Sign the challenge
      const signature = await signChallenge(challenge, privateKey);

      // 4. Verify with server
      const verifyRes = await fetch(`${serverUrl}/api/auth/passkey/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature, challenge }),
      });

      const user = await verifyRes.json();
      onSuccess(user);
    } catch (e) {
      const err = e as Error;
      setError(err.message);
      onError?.(err);
    } finally {
      setLoading(false);
    }
  };

  // ── Email Login ────────────────────────────────────────────────────────────
  const handleEmail = async () => {
    setLoading(true);
    setError("");
    try {
      const salt = generateSalt();
      const hashedPw = await hashPassword(form.password, salt);

      const res = await fetch(`${serverUrl}/api/auth/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, hashedPassword: hashedPw, salt }),
      });

      if (!res.ok) throw new Error("Invalid email or password");
      const user = await res.json();
      onSuccess(user);
    } catch (e) {
      const err = e as Error;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Phone OTP Login ────────────────────────────────────────────────────────
  const handleSendOtp = async () => {
    setLoading(true);
    setError("");
    try {
      await fetch(`${serverUrl}/api/auth/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone }),
      });
      setOtpSent(true);
    } catch (e) {
      setError("Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${serverUrl}/api/auth/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: form.phone, otp: form.otp }),
      });
      if (!res.ok) throw new Error("Invalid OTP");
      const user = await res.json();
      onSuccess(user);
    } catch (e) {
      const err = e as Error;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
    }}>
      <div style={{
        background: bg, color: text, borderRadius: "16px", padding: "32px",
        width: "380px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        fontFamily: "system-ui, sans-serif",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h2 style={{ margin: 0, fontSize: "20px" }}>🔐 VerIDen</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "20px", color: text }}>×</button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
          {(["passkey", "email", "phone"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "8px", borderRadius: "8px", border: `1px solid ${border}`,
              background: tab === t ? "#6366f1" : "transparent",
              color: tab === t ? "#fff" : text,
              cursor: "pointer", fontSize: "13px", fontWeight: 500,
            }}>
              {t === "passkey" ? "🔑 Passkey" : t === "email" ? "📧 Email" : "📱 Phone"}
            </button>
          ))}
        </div>

        {/* Passkey Tab */}
        {tab === "passkey" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#888", fontSize: "14px", marginBottom: "20px" }}>
              No password needed. Your device is your key.
            </p>
            <button onClick={handlePasskey} disabled={loading} style={{
              width: "100%", padding: "14px", borderRadius: "10px",
              background: "#6366f1", color: "#fff", border: "none",
              fontSize: "16px", fontWeight: 600, cursor: "pointer",
            }}>
              {loading ? "Verifying..." : "Sign in with Passkey"}
            </button>
          </div>
        )}

        {/* Email Tab */}
        {tab === "email" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input
              type="email" placeholder="Email address" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              style={{ padding: "12px", borderRadius: "8px", border: `1px solid ${border}`, background: "transparent", color: text, fontSize: "14px" }}
            />
            <input
              type="password" placeholder="Password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              style={{ padding: "12px", borderRadius: "8px", border: `1px solid ${border}`, background: "transparent", color: text, fontSize: "14px" }}
            />
            <button onClick={handleEmail} disabled={loading} style={{
              padding: "14px", borderRadius: "10px", background: "#6366f1",
              color: "#fff", border: "none", fontSize: "15px", fontWeight: 600, cursor: "pointer",
            }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </div>
        )}

        {/* Phone Tab */}
        {tab === "phone" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <input
              type="tel" placeholder="+8801XXXXXXXXX" value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              style={{ padding: "12px", borderRadius: "8px", border: `1px solid ${border}`, background: "transparent", color: text, fontSize: "14px" }}
            />
            {!otpSent ? (
              <button onClick={handleSendOtp} disabled={loading} style={{
                padding: "14px", borderRadius: "10px", background: "#6366f1",
                color: "#fff", border: "none", fontSize: "15px", fontWeight: 600, cursor: "pointer",
              }}>
                {loading ? "Sending..." : "Send OTP"}
              </button>
            ) : (
              <>
                <input
                  type="text" placeholder="Enter 6-digit OTP" value={form.otp}
                  onChange={e => setForm(f => ({ ...f, otp: e.target.value }))}
                  style={{ padding: "12px", borderRadius: "8px", border: `1px solid ${border}`, background: "transparent", color: text, fontSize: "14px" }}
                />
                <button onClick={handleVerifyOtp} disabled={loading} style={{
                  padding: "14px", borderRadius: "10px", background: "#6366f1",
                  color: "#fff", border: "none", fontSize: "15px", fontWeight: 600, cursor: "pointer",
                }}>
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </>
            )}
          </div>
        )}

        {error && (
          <p style={{ color: "#ef4444", fontSize: "13px", marginTop: "12px", textAlign: "center" }}>
            ⚠️ {error}
          </p>
        )}

        <p style={{ color: "#888", fontSize: "11px", textAlign: "center", marginTop: "20px" }}>
          🔒 E2E Encrypted • Open Source • Your data stays yours
        </p>
      </div>
    </div>
  );
}

// ─── Vanilla JS mount (for non-React apps) ───────────────────────────────────

export function mount(
  selector: string,
  options: Omit<VerIDenButtonProps, "label"> & { label?: string }
) {
  const el = document.querySelector(selector);
  if (!el) throw new Error(`VerIDen: element "${selector}" not found`);

  // Dynamically render React component
  const { createRoot } = require("react-dom/client");
  const root = createRoot(el);
  root.render(React.createElement(VerIDenButton, options));
}

export default { VerIDenButton, mount };
