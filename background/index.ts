import { fetchCryptoPrices } from "~/lib/api/coingecko"
import { PRICE_REFRESH_MS } from "~/lib/constants"
import type { CryptoPrices } from "~/lib/types"

// Cached prices
let cachedPrices: CryptoPrices | null = null

// Start price refresh interval
const startPriceRefresh = () => {
    const refresh = async () => {
        try {
            cachedPrices = await fetchCryptoPrices()
            console.log("[Background] Prices updated:", cachedPrices)
        } catch (error) {
            console.error("[Background] Failed to fetch prices:", error)
        }
    }

    // Initial fetch
    refresh()

    // Set up interval
    setInterval(refresh, PRICE_REFRESH_MS)
}

// Initialize
startPriceRefresh()

// Message handlers
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("[Background] Received message:", message.type)

    switch (message.type) {
        case "GET_PRICES":
            if (cachedPrices) {
                sendResponse({ success: true, data: cachedPrices })
            } else {
                fetchCryptoPrices()
                    .then(prices => {
                        cachedPrices = prices
                        sendResponse({ success: true, data: prices })
                    })
                    .catch(error => {
                        sendResponse({ success: false, error: error.message })
                    })
                return true // Keep channel open for async response
            }
            break

        case "OPEN_POPUP":
            // Store cart data for popup to retrieve
            chrome.storage.local.set({
                pendingCartData: {
                    cartTotal: message.payload.cartTotal,
                    storeName: message.payload.storeName,
                    storeUrl: message.payload.storeUrl,
                    timestamp: Date.now()
                }
            })

            // Open popup (action.openPopup requires user gesture, so we can't call it here)
            // The popup will check for pendingCartData on open
            sendResponse({ success: true })
            break

        case "GET_CART_DATA":
            chrome.storage.local.get("pendingCartData", (result) => {
                if (result.pendingCartData) {
                    // Check if data is recent (< 5 minutes old)
                    const age = Date.now() - result.pendingCartData.timestamp
                    if (age < 5 * 60 * 1000) {
                        sendResponse({ success: true, data: result.pendingCartData })
                    } else {
                        chrome.storage.local.remove("pendingCartData")
                        sendResponse({ success: false, error: "Cart data expired" })
                    }
                } else {
                    sendResponse({ success: false, error: "No cart data" })
                }
            })
            return true // Keep channel open for async response

        case "CLEAR_CART_DATA":
            chrome.storage.local.remove("pendingCartData")
            sendResponse({ success: true })
            break

        default:
            sendResponse({ success: false, error: "Unknown message type" })
    }

    return false
})

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
    // This is called when user clicks the extension icon
    // Inject content script if not already injected
    if (tab.id && tab.url) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["contents/inject-button.js"]
        }).catch(err => {
            console.log("[Background] Script injection failed (may already be injected):", err)
        })
    }
})

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === "install") {
        console.log("[Background] Extension installed")
        // Could open onboarding page here
    } else if (details.reason === "update") {
        console.log("[Background] Extension updated to version", chrome.runtime.getManifest().version)
    }
})

export { }
