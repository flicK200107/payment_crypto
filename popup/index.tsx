import "~/style.css"
import { useEffect } from "react"
import { useStore } from "~/lib/store"
import { fetchCryptoPrices } from "~/lib/api/coingecko"
import { PRICE_REFRESH_MS, EXTENSION_NAME } from "~/lib/constants"
import QuoteCalculator from "./components/QuoteCalculator"
import PaymentStep from "./components/PaymentStep"
import OrderDetailsForm from "./components/OrderDetailsForm"
import ConfirmationStep from "./components/ConfirmationStep"
import StatusTracker from "./components/StatusTracker"
import Header from "./components/Header"

function IndexPopup() {
    const {
        currentStep,
        setPrices,
        generateQuote,
        setCartData,
        isLoading,
        error,
        setError
    } = useStore()

    // Fetch prices on mount and set up refresh interval
    useEffect(() => {
        const loadPrices = async () => {
            try {
                const prices = await fetchCryptoPrices()
                setPrices(prices)
                generateQuote()
            } catch (err) {
                setError("Failed to fetch crypto prices")
            }
        }

        loadPrices()

        const interval = setInterval(loadPrices, PRICE_REFRESH_MS)
        return () => clearInterval(interval)
    }, [])

    // Load cart data from storage on mount (set by content script button click)
    useEffect(() => {
        const loadCartData = async () => {
            try {
                const result = await chrome.storage.local.get("pendingCartData")
                if (result.pendingCartData) {
                    const { cartTotal, storeName, storeUrl, timestamp } = result.pendingCartData

                    // Check if data is recent (< 5 minutes old)
                    const age = Date.now() - timestamp
                    if (age < 5 * 60 * 1000 && cartTotal) {
                        console.log("[Popup] Loaded cart data from storage:", { cartTotal, storeName })
                        setCartData(cartTotal, storeName, storeUrl)
                        generateQuote()

                        // Clear the data after loading
                        await chrome.storage.local.remove("pendingCartData")
                    }
                }
            } catch (error) {
                console.error("[Popup] Failed to load cart data:", error)
            }
        }

        loadCartData()
    }, [setCartData, generateQuote])

    const renderStep = () => {
        switch (currentStep) {
            case "quote":
                return <QuoteCalculator />
            case "payment":
                return <PaymentStep />
            case "details":
                return <OrderDetailsForm />
            case "confirmation":
                return <ConfirmationStep />
            case "status":
                return <StatusTracker />
            default:
                return <QuoteCalculator />
        }
    }

    return (
        <div
            className="min-h-[600px] w-[400px] flex flex-col"
            style={{
                background: "linear-gradient(180deg, #0f0f23 0%, #0a0a1a 100%)"
            }}
        >
            {/* Header */}
            <Header />

            {/* Error Banner */}
            {error && (
                <div className="mx-4 mt-2 p-3 rounded-lg bg-red-500/20 border border-red-500/30">
                    <p className="text-red-400 text-sm">{error}</p>
                    <button
                        onClick={() => setError(null)}
                        className="text-red-300 text-xs underline mt-1"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 p-4 overflow-y-auto">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="w-12 h-12 border-4 border-crypto-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-white/60 text-sm">Loading...</p>
                        </div>
                    </div>
                ) : (
                    <div className="animate-fade-in">
                        {renderStep()}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="p-4 border-t border-white/5">
                <p className="text-white/30 text-xs text-center">
                    © 2024 {EXTENSION_NAME} • Secure & Private
                </p>
            </footer>
        </div>
    )
}

export default IndexPopup
