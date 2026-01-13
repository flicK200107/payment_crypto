# 🚀 SETUP GUIDE - Crypto Checkout Extension

A super simple step-by-step guide to get the extension running.

---

## 📦 Step 1: Open Terminal in Project Folder

Open Terminal app and type:

```bash
cd /Users/ivanhorodetskyii/extension_crypto
```

Press **Enter**.

---

## 📥 Step 2: Install Dependencies

Copy and paste this command:

```bash
npm install --ignore-scripts && npm install --platform=darwin --arch=arm64 sharp
```

Press **Enter** and wait (2-3 minutes).

---

## 🏗️ Step 3: Build the Extension

```bash
npm run build
```

You should see:
```
🟢 DONE   | Finished in ...ms!
```

---

## 🌐 Step 4: Load Extension in Chrome

1. Open **Chrome** browser
2. In address bar, type: `chrome://extensions`
3. Press **Enter**
4. Turn ON **"Developer mode"** (top right toggle)
5. Click **"Load unpacked"** button
6. Navigate to this folder:
   ```
   /Users/ivanhorodetskyii/extension_crypto/build/chrome-mv3-prod
   ```
7. Click **"Select"**

✅ You should see **"Crypto Checkout"** in your extensions!

---

## 🖥️ Step 5: Start Backend Server

Open a **NEW** terminal window (Cmd+N) and run:

```bash
cd /Users/ivanhorodetskyii/extension_crypto/backend
npm install
npm run dev
```

You should see:
```
🚀 Crypto Checkout API running on port 3001
```

---

## ✅ Step 6: Test It!

1. Go to **amazon.de** 
2. Add something to your cart
3. Go to the cart page
4. Look for the floating **"Pay with Crypto"** button (bottom right)
5. Click it to see the popup!

---

## 🔧 Before Going Live

### Update Wallet Addresses
Edit: `/Users/ivanhorodetskyii/extension_crypto/lib/constants.ts`

Replace the placeholder addresses with your real crypto wallet addresses.

### Configure Backend
```bash
cd /Users/ivanhorodetskyii/extension_crypto/backend
cp .env.example .env
```

Then edit `.env` with your:
- Google Sheets API credentials
- Email SMTP settings

---

## 💻 Quick Commands

| What | Command |
|------|---------|
| Build extension | `npm run build` |
| Development mode | `npm run dev` |
| Start backend | `cd backend && npm run dev` |

---

## 🆘 Troubleshooting

### "npm: command not found"
→ Install Node.js from: https://nodejs.org/

### "ENOENT: no such file or directory"
→ Make sure you're in the right folder. Run:
```bash
cd /Users/ivanhorodetskyii/extension_crypto
```

### Extension not working
1. Go to `chrome://extensions`
2. Click the refresh icon on Crypto Checkout
3. Reload the Amazon page

### Build errors with sharp
→ Run: `npm install --platform=darwin --arch=arm64 sharp`

---

## 🎉 Done!

Your Crypto Checkout extension is ready! 💰₿
