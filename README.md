# VerIDen 🔐

> **Ver**ified **I**dentity, **Den**tralized — Open-source, E2E Encrypted Authentication Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-blue.svg)]()
[![Self Hostable](https://img.shields.io/badge/Self%20Hostable-Yes-orange.svg)]()

VerIDen is a **free, open-source alternative to "Sign in with Google / Facebook"** — where **no one can decrypt your users' data**, not even the server.

---

## ✨ Why VerIDen?

| Problem | VerIDen Solution |
|---|---|
| Google/Facebook can shut down anytime | Self-hosted, you own everything |
| Third-party stores your user data | E2E encrypted — server sees nothing |
| Vendor lock-in | Open-source, MIT licensed |
| Complex setup | One `docker-compose up` command |
| Only big apps can afford it | 100% free, forever |

---

## 🔐 How Encryption Works

```
User Registers
      │
      ▼
  Browser generates Key Pair
      │
      ├── Public Key  ──────► Saved on Server (safe to store)
      │
      └── Private Key ──────► Stays on user's device ONLY
                               Never sent to server. Ever.

Login Flow:
  Server sends Challenge ──► User signs with Private Key
  Server verifies with Public Key ──► ✅ Access Granted

Result: Server never knows the password or private key.
        No one can decrypt user data — not even you.
```

---

## 🚀 Quick Start (Self-Host in 60 seconds)

```bash
git clone https://github.com/antorparvez/veriden-.git
cd veriden-
cp .env.example .env
docker-compose up -d
```

Open `http://localhost:3000` — done! ✅

---

## 📦 SDK — Add "Sign in with VerIDen" to Any App

### Install

```bash
npm install @veriden/sdk
```

### React / Next.js

```jsx
import { VerIDenButton } from '@veriden/sdk'

export default function LoginPage() {
  return (
    <VerIDenButton
      serverUrl="https://your-veriden-instance.com"
      onSuccess={(user) => console.log('Logged in:', user)}
    />
  )
}
```

### Plain HTML

```html
<script src="https://cdn.veriden.io/sdk.js"></script>
<div id="veriden-login"></div>
<script>
  VerIDen.mount('#veriden-login', {
    serverUrl: 'https://your-veriden-instance.com',
    onSuccess: (user) => console.log(user)
  })
</script>
```

---

## 🏗️ Project Structure

```
veriden/
├── apps/
│   ├── server/          # Next.js Auth Server (self-hostable)
│   └── dashboard/       # Admin Panel
├── packages/
│   ├── core/            # E2E Encryption Logic
│   ├── sdk/             # SDK for integrating into any app
│   └── ui/              # Login Widget Components
├── docker-compose.yml   # One-click deployment
└── docs/                # Documentation
```

---

## 🔑 Login Methods Supported

- ✅ **Passkey / WebAuthn** (most secure — no password needed)
- ✅ **Email + Password** (E2E encrypted)
- ✅ **Phone OTP** (SMS verification)
- ✅ **Magic Link** (email link login)
- 🔜 **TOTP / Authenticator App** (coming soon)

---

## 🌍 Self-Hosting Options

| Option | Command |
|---|---|
| Docker (recommended) | `docker-compose up -d` |
| Node.js | `npm run start` |
| Vercel (free) | `vercel deploy` |

---

## 🤝 Contributing

VerIDen is community-driven. Contributions are welcome!

```bash
git clone https://github.com/antorparvez/veriden-.git
cd veriden-
npm install
npm run dev
```

See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.

---

## 📄 License

MIT © [VerIDen Contributors](https://github.com/antorparvez/veriden-)

---

<p align="center">Built with ❤️ for a free, private internet</p>
