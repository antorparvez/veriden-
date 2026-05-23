import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VerIDen — Open Source Auth",
  description: "E2E Encrypted, self-hosted authentication. Free forever.",
};

export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#fff",
      fontFamily: "'Courier New', monospace",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
    }}>
      <div style={{ textAlign: "center", maxWidth: "600px" }}>
        <div style={{ fontSize: "64px", marginBottom: "16px" }}>🔐</div>
        <h1 style={{
          fontSize: "48px",
          fontWeight: 900,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: "16px",
        }}>
          VerIDen
        </h1>
        <p style={{ color: "#888", fontSize: "18px", marginBottom: "40px", lineHeight: 1.6 }}>
          Your self-hosted, E2E encrypted authentication server is running.
        </p>

        <div style={{
          background: "#111",
          border: "1px solid #222",
          borderRadius: "12px",
          padding: "24px",
          marginBottom: "32px",
          textAlign: "left",
        }}>
          <p style={{ color: "#6366f1", marginBottom: "12px", fontSize: "13px" }}>QUICK START — ADD TO YOUR APP</p>
          <code style={{ color: "#4ade80", fontSize: "13px", lineHeight: 2 }}>
            npm install @veriden/sdk<br />
            <span style={{ color: "#888" }}>{`// In your React app:`}</span><br />
            import {"{ VerIDenButton }"} from &apos;@veriden/sdk&apos;<br /><br />
            <span style={{ color: "#f59e0b" }}>{`<VerIDenButton`}</span><br />
            &nbsp;&nbsp;serverUrl=&quot;{typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}&quot;<br />
            &nbsp;&nbsp;onSuccess={`{(user) => console.log(user)}`}<br />
            <span style={{ color: "#f59e0b" }}>{`/>`}</span>
          </code>
        </div>

        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          {[
            { label: "📖 Docs", href: "https://github.com/antorparvez/veriden-" },
            { label: "🐙 GitHub", href: "https://github.com/antorparvez/veriden-" },
            { label: "🔑 Dashboard", href: "/dashboard" },
          ].map(link => (
            <a key={link.href} href={link.href} style={{
              padding: "12px 24px",
              borderRadius: "8px",
              border: "1px solid #333",
              color: "#fff",
              textDecoration: "none",
              fontSize: "14px",
              transition: "border-color 0.2s",
            }}>
              {link.label}
            </a>
          ))}
        </div>

        <p style={{ color: "#444", fontSize: "12px", marginTop: "48px" }}>
          MIT Licensed • Open Source • Built for Privacy
        </p>
      </div>
    </main>
  );
}
