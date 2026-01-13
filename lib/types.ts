// Order and fulfillment types
export interface Order {
    id: string;
    createdAt: string;
    updatedAt: string;
    status: OrderStatus;

    // Shopping details
    storeName: string;
    storeUrl: string;
    orderUrl?: string;
    cartTotal: number;
    currency: string;

    // Fee calculation
    feePercent: number;
    feeFixed: number;
    totalWithFee: number;

    // Crypto payment
    cryptoType: CryptoType;
    cryptoAmount: number;
    cryptoPrice: number; // Price at time of quote
    walletAddress: string;
    txHash?: string;

    // Customer details
    customerEmail: string;
    deliveryAddress: string;
    notes?: string;

    // Screenshot (base64 or URL)
    screenshotUrl?: string;
}

export type OrderStatus =
    | "pending_payment"
    | "payment_received"
    | "processing"
    | "purchased"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "refunded";

export type CryptoType = "USDT" | "ETH" | "SOL" | "BTC";

export interface CryptoPrices {
    USDT: number;
    ETH: number;
    SOL: number;
    BTC: number;
    lastUpdated: number;
}

export interface Quote {
    cartTotal: number;
    currency: string;
    feePercent: number;
    feeFixed: number;
    totalWithFee: number;
    cryptoPrices: CryptoPrices;
    cryptoAmounts: Record<CryptoType, number>;
    expiresAt: number;
}

export interface WalletInfo {
    type: CryptoType;
    address: string;
    network: string;
    icon: string;
}

export interface SiteConfig {
    name: string;
    hostPatterns: string[];
    cartSelectors: string[];
    checkoutSelectors: string[];
    priceSelector: string;
    currencySymbol: string;
}

export interface OrderSubmission {
    storeUrl: string;
    storeName: string;
    orderUrl?: string;
    cartTotal: number;
    currency: string;
    cryptoType: CryptoType;
    cryptoAmount: number;
    txHash: string;
    customerEmail: string;
    deliveryAddress: string;
    notes?: string;
    screenshotBase64?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

// Message types for extension communication
export type MessageType =
    | "GET_QUOTE"
    | "SUBMIT_ORDER"
    | "GET_ORDER_STATUS"
    | "SCRAPE_PRICE"
    | "GET_PRICES";

export interface ExtensionMessage<T = unknown> {
    type: MessageType;
    payload?: T;
}

export interface ExtensionResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
}
