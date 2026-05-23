# VerIDen — GitHub Push Guide

## Step 1: Download করুন
নিচের সব files download করে আপনার computer-এ রাখুন।

## Step 2: Terminal খুলুন এবং এই commands run করুন:

```bash
# 1. Project folder-এ যান
cd veriden

# 2. Git initialize (যদি না থাকে)
git init

# 3. GitHub remote যোগ করুন
git remote add origin https://github.com/antorparvez/veriden-.git

# 4. সব files add করুন
git add .

# 5. First commit করুন
git commit -m "🔐 Initial release — VerIDen v0.1.0

- E2E encrypted authentication platform
- Passkey / WebAuthn support
- Email + Password login
- Phone OTP login
- Self-hostable with Docker
- React SDK for easy integration
- MIT Licensed"

# 6. GitHub-এ push করুন
git push -u origin main
```

## Done! 🎉

আপনার repo live হবে:
https://github.com/antorparvez/veriden-
