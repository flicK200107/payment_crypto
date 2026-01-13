import { SUPPORTED_SITES } from "../constants";
import type { SiteConfig } from "../types";

/**
 * Get site configuration for the current hostname
 */
export function getCurrentSiteConfig(): SiteConfig | null {
    const hostname = window.location.hostname.replace("www.", "");

    return SUPPORTED_SITES.find(site =>
        site.hostPatterns.some(pattern =>
            hostname === pattern || hostname === pattern.replace("www.", "")
        )
    ) || null;
}

/**
 * Check if current page is a cart or checkout page
 */
export function isCartOrCheckoutPage(siteConfig: SiteConfig): boolean {
    const url = window.location.href.toLowerCase();
    const pathname = window.location.pathname.toLowerCase();

    // Common cart/checkout patterns
    const cartPatterns = [
        "/cart",
        "/basket",
        "/warenkorb",
        "/checkout",
        "/kasse",
        "/buy",
        "/order",
        "/bestellung"
    ];

    const hasCartPattern = cartPatterns.some(pattern =>
        pathname.includes(pattern) || url.includes(pattern)
    );

    // Also check for checkout selectors in the DOM
    const hasCheckoutElements = siteConfig.checkoutSelectors.some(selector => {
        try {
            return document.querySelector(selector) !== null;
        } catch {
            return false;
        }
    });

    return hasCartPattern || hasCheckoutElements;
}

/**
 * Scrape cart total from the page
 */
export function scrapeCartTotal(siteConfig: SiteConfig): number | null {
    // Try each selector in order
    for (const selector of siteConfig.cartSelectors) {
        try {
            const element = document.querySelector(selector);
            if (element) {
                const priceText = element.textContent?.trim() || "";
                const price = parsePrice(priceText, siteConfig.currencySymbol);
                if (price !== null && price > 0) {
                    return price;
                }
            }
        } catch (e) {
            console.error(`Selector failed: ${selector}`, e);
        }
    }

    // Fallback: Try to find any element with price-like content
    return tryFallbackPriceScraping(siteConfig);
}

/**
 * Parse price string to number
 */
export function parsePrice(priceText: string, currencySymbol: string): number | null {
    if (!priceText) return null;

    // Remove currency symbols and common text
    let cleaned = priceText
        .replace(/[€$£¥₹]/g, "")
        .replace(/EUR|USD|GBP/gi, "")
        .replace(/Gesamt|Total|Subtotal|Summe/gi, "")
        .replace(/inkl\.|incl\.|MwSt|VAT/gi, "")
        .trim();

    // Handle German number format (1.234,56)
    if (cleaned.includes(",") && cleaned.includes(".")) {
        // Check if comma comes after dot (German format)
        if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
            cleaned = cleaned.replace(/\./g, "").replace(",", ".");
        } else {
            // US format
            cleaned = cleaned.replace(/,/g, "");
        }
    } else if (cleaned.includes(",")) {
        // Single comma - likely German decimal
        cleaned = cleaned.replace(",", ".");
    }

    // Extract number
    const match = cleaned.match(/[\d.]+/);
    if (!match) return null;

    const price = parseFloat(match[0]);
    return isNaN(price) ? null : price;
}

/**
 * Fallback price scraping using common patterns
 */
function tryFallbackPriceScraping(siteConfig: SiteConfig): number | null {
    const fallbackSelectors = [
        "[class*='total']",
        "[class*='price']",
        "[class*='sum']",
        "[class*='amount']",
        "[data-testid*='total']",
        "[data-testid*='price']"
    ];

    for (const selector of fallbackSelectors) {
        try {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                const text = element.textContent?.trim() || "";
                // Only consider if it contains the currency symbol
                if (text.includes(siteConfig.currencySymbol)) {
                    const price = parsePrice(text, siteConfig.currencySymbol);
                    if (price !== null && price > 0 && price < 100000) {
                        return price;
                    }
                }
            }
        } catch {
            continue;
        }
    }

    return null;
}

/**
 * Get store name from current site
 */
export function getStoreName(): string {
    const config = getCurrentSiteConfig();
    if (config) return config.name;

    // Fallback to hostname
    const hostname = window.location.hostname;
    return hostname
        .replace("www.", "")
        .split(".")[0]
        .charAt(0).toUpperCase() + hostname.split(".")[0].slice(1);
}
