import { COINGECKO_IDS, API_CONFIG } from "../constants";
import type { CryptoPrices, CryptoType } from "../types";

// Cache for prices
let priceCache: CryptoPrices | null = null;
let lastFetch = 0;
const CACHE_DURATION = 30000; // 30 seconds

/**
 * Fetch current crypto prices from CoinGecko
 */
export async function fetchCryptoPrices(): Promise<CryptoPrices> {
    const now = Date.now();

    // Return cached prices if still valid
    if (priceCache && (now - lastFetch) < CACHE_DURATION) {
        return priceCache;
    }

    const ids = Object.values(COINGECKO_IDS).join(",");
    const url = `${API_CONFIG.coingeckoUrl}/simple/price?ids=${ids}&vs_currencies=eur`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`CoinGecko API error: ${response.status}`);
        }

        const data = await response.json();

        priceCache = {
            USDT: data[COINGECKO_IDS.USDT]?.eur || 1,
            ETH: data[COINGECKO_IDS.ETH]?.eur || 0,
            SOL: data[COINGECKO_IDS.SOL]?.eur || 0,
            BTC: data[COINGECKO_IDS.BTC]?.eur || 0,
            lastUpdated: now
        };

        lastFetch = now;
        return priceCache;
    } catch (error) {
        console.error("Failed to fetch crypto prices:", error);

        // Return cached or fallback prices
        if (priceCache) {
            return priceCache;
        }

        // Fallback prices (should be updated regularly)
        return {
            USDT: 0.92,
            ETH: 2800,
            SOL: 180,
            BTC: 95000,
            lastUpdated: now
        };
    }
}

/**
 * Calculate crypto amount for a given EUR value
 */
export function calculateCryptoAmount(
    eurAmount: number,
    cryptoType: CryptoType,
    prices: CryptoPrices
): number {
    const price = prices[cryptoType];
    if (!price || price <= 0) return 0;

    return Number((eurAmount / price).toFixed(8));
}

/**
 * Format crypto amount for display
 */
export function formatCryptoAmount(amount: number, cryptoType: CryptoType): string {
    const decimals = cryptoType === "BTC" ? 8 : cryptoType === "ETH" ? 6 : 4;
    return amount.toFixed(decimals);
}

/**
 * Format EUR amount for display
 */
export function formatEurAmount(amount: number): string {
    return new Intl.NumberFormat("de-DE", {
        style: "currency",
        currency: "EUR"
    }).format(amount);
}
