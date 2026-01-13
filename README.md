# Crypto Checkout Extension

A Chrome extension enabling users to pay for online shopping with cryptocurrency (USDT, SOL, BTC, ETH) via a manual fulfillment service.

## Features

- 🛒 **Price Scraping** - Automatically detects cart totals on supported stores
- 💰 **Multi-Crypto Support** - Pay with USDT, ETH, SOL, or BTC
- 📱 **Wallet Integration** - Connect MetaMask or Phantom wallet
- 📊 **Real-time Quotes** - Live crypto prices via CoinGecko
- 📧 **Status Updates** - Email notifications throughout the fulfillment process
- 🔒 **Secure** - No private keys stored, all transactions user-initiated

## Supported Stores

- Amazon (DE/US)
- Zalando
- Otto
- MediaMarkt
- Saturn
- eBay

## Project Structure

```
extension_crypto/
├── contents/           # Content scripts for button injection
├── popup/              # React popup UI
│   └── components/     # UI components
├── background/         # Service worker
├── lib/                # Shared utilities
│   ├── api/            # API clients
│   └── scrapers/       # Site-specific scrapers
├── backend/            # Express.js API server
│   └── src/
│       ├── routes/     # API routes
│       └── services/   # Business logic
└── assets/             # Icons and images
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Chrome browser

### Extension Setup

```bash
# Install dependencies
cd /Users/ivanhorodetskyii/extension_crypto
npm install

# Development mode (with hot reload)
npm run dev

# Production build
npm run build
```

### Backend Setup

```bash
# Install backend dependencies
cd backend
npm install

# Copy environment template
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev
```

### Load Extension in Chrome

1. Run `npm run dev` in the extension root
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `build/chrome-mv3-dev` folder

## Configuration

### Environment Variables (Backend)

| Variable | Description |
|----------|-------------|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Google Sheets API service account |
| `GOOGLE_PRIVATE_KEY` | Service account private key |
| `GOOGLE_SHEET_ID` | Target spreadsheet ID |
| `SMTP_HOST` | Email server host |
| `SMTP_USER` | Email username |
| `SMTP_PASS` | Email password |
| `TEAM_EMAIL` | Team notification email |
| `ETHERSCAN_API_KEY` | For ETH/USDT tx verification |

### Wallet Addresses

Update the service wallet addresses in:
- `lib/constants.ts` (extension)
- `backend/src/routes/orders.ts` (backend)

## Fee Structure

- **Service Fee**: 5% of cart total
- **Processing Fee**: €10 fixed

## Development

### Extension Commands

```bash
npm run dev      # Start dev server with HMR
npm run build    # Production build
npm run package  # Create .zip for Chrome Web Store
npm run test     # Run tests
```

### Backend Commands

```bash
npm run dev      # Start with hot reload
npm run build    # Compile TypeScript
npm run start    # Run production build
npm run test     # Run tests
```

## Deployment

### Extension

1. Run `npm run build`
2. Create a new extension in Chrome Web Store Developer Dashboard
3. Upload the generated `.zip` file

### Backend (Vercel)

1. Push backend folder to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

## Legal Notices

This service is a purchasing assistance tool, not a financial service. Users are responsible for understanding the risks associated with cryptocurrency transactions.

⚠️ **BaFin Disclaimer**: This is not financial advice. We are not a licensed financial institution.

## License

MIT
