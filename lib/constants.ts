import type { CryptoType, SiteConfig, WalletInfo } from "./types";

// Fee structure
export const FEE_PERCENT = 5; // 5%
export const FEE_FIXED_EUR = 10; // €10

// Service wallet addresses (REPLACE WITH ACTUAL ADDRESSES)
export const WALLET_ADDRESSES: Record<CryptoType, WalletInfo> = {
    USDT: {
        type: "USDT",
        address: "0x742d35Cc6634C0532925a3b844Bc9e7595f00000", // TODO: Replace
        network: "Ethereum (ERC-20)",
        icon: "💵"
    },
    ETH: {
        type: "ETH",
        address: "0x742d35Cc6634C0532925a3b844Bc9e7595f00000", // TODO: Replace
        network: "Ethereum Mainnet",
        icon: "⟠"
    },
    SOL: {
        type: "SOL",
        address: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", // TODO: Replace
        network: "Solana Mainnet",
        icon: "◎"
    },
    BTC: {
        type: "BTC",
        address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", // TODO: Replace
        network: "Bitcoin Mainnet",
        icon: "₿"
    }
};

// Supported store configurations
export const SUPPORTED_SITES: SiteConfig[] = [
    {
        name: "Amazon DE",
        hostPatterns: ["amazon.de", "www.amazon.de"],
        cartSelectors: [
            "#sc-subtotal-amount-activecart",
            "[data-name='Active Items Subtotal']",
            ".sc-subtotal-amount-activecart"
        ],
        checkoutSelectors: [
            "#nav-cart",
            "[data-nav-ref='nav_cart']",
            "#checkout"
        ],
        priceSelector: ".a-price .a-offscreen",
        currencySymbol: "€"
    },
    {
        name: "Amazon US",
        hostPatterns: ["amazon.com", "www.amazon.com"],
        cartSelectors: [
            "#sc-subtotal-amount-activecart",
            "[data-name='Active Items Subtotal']"
        ],
        checkoutSelectors: ["#nav-cart", "#checkout"],
        priceSelector: ".a-price .a-offscreen",
        currencySymbol: "$"
    },
    {
        name: "Zalando DE",
        hostPatterns: ["zalando.de", "www.zalando.de"],
        cartSelectors: [
            "[data-testid='cart-total']",
            ".z-cart__total-price",
            "[class*='total-price']"
        ],
        checkoutSelectors: ["[data-testid='cart-link']"],
        priceSelector: "[data-testid='product-price']",
        currencySymbol: "€"
    },
    {
        name: "Otto",
        hostPatterns: ["otto.de", "www.otto.de"],
        cartSelectors: [
            "[data-qa='basket-total']",
            ".prd_price--sale",
            ".basket-total"
        ],
        checkoutSelectors: ["[data-qa='basket-link']"],
        priceSelector: ".prd_price--sale",
        currencySymbol: "€"
    },
    {
        name: "MediaMarkt",
        hostPatterns: ["mediamarkt.de", "www.mediamarkt.de"],
        cartSelectors: [
            "[data-test='basket-summary-total']",
            ".basket-summary__total-value"
        ],
        checkoutSelectors: ["[data-test='header-basket']"],
        priceSelector: "[data-test='product-price']",
        currencySymbol: "€"
    },
    {
        name: "Saturn",
        hostPatterns: ["saturn.de", "www.saturn.de"],
        cartSelectors: [
            "[data-test='basket-summary-total']",
            ".basket-summary__total-value"
        ],
        checkoutSelectors: ["[data-test='header-basket']"],
        priceSelector: "[data-test='product-price']",
        currencySymbol: "€"
    },
    {
        name: "eBay DE",
        hostPatterns: ["ebay.de", "www.ebay.de"],
        cartSelectors: [
            ".item-price",
            "[data-testid='cart-total']"
        ],
        checkoutSelectors: ["#gh-cart-n"],
        priceSelector: ".s-item__price",
        currencySymbol: "€"
    }
];

// API endpoints
export const API_CONFIG = {
    backendUrl: process.env.PLASMO_PUBLIC_BACKEND_URL || "https://crypto-checkout-api.vercel.app",
    coingeckoUrl: "https://api.coingecko.com/api/v3",
    etherscanUrl: "https://api.etherscan.io/api",
    solscanUrl: "https://public-api.solscan.io"
};

// CoinGecko coin IDs
export const COINGECKO_IDS: Record<CryptoType, string> = {
    USDT: "tether",
    ETH: "ethereum",
    SOL: "solana",
    BTC: "bitcoin"
};

// Quote expiration time (5 minutes)
export const QUOTE_EXPIRY_MS = 5 * 60 * 1000;

// Price refresh interval (30 seconds)
export const PRICE_REFRESH_MS = 30 * 1000;

// Extension display name
export const EXTENSION_NAME = "Crypto Checkout";

// Legal disclaimers
export const LEGAL = {
    feeDisclosure: `Service fee: ${FEE_PERCENT}% + €${FEE_FIXED_EUR} per transaction`,
    riskWarning: "Cryptocurrency prices are volatile. Final amounts may vary slightly based on market conditions at the time of purchase.",
    bafinNotice: "This is a purchasing assistance service, not financial advice. We are not a licensed financial institution under BaFin regulations.",
    privacyNote: "We only collect information necessary to fulfill your order. No wallet private keys are ever stored."
};
