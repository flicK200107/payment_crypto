import { useState, useEffect } from "react"
import { useStore } from "~/lib/store"
import { formatEurAmount, formatCryptoAmount } from "~/lib/api/coingecko"
import { WALLET_ADDRESSES, LEGAL } from "~/lib/constants"
import type { CryptoType } from "~/lib/types"

const cryptoColors: Record<CryptoType, string> = {
    USDT: "bg-usdt",
    ETH: "bg-eth",
    SOL: "bg-sol",
    BTC: "bg-btc"
}

const cryptoIcons: Record<CryptoType, string> = {
    USDT: "💵",
    ETH: "⟠",
    SOL: "◎",
    BTC: "₿"
}

export default function QuoteCalculator() {
    const {
        quote,
        selectedCrypto,
        setSelectedCrypto,
        setStep,
        cartTotal,
        storeName,
        generateQuote,
        prices
    } = useStore()

    const [manualTotal, setManualTotal] = useState("")
    const [timeLeft, setTimeLeft] = useState(0)

    // Quote expiry countdown
    useEffect(() => {
        if (!quote) return

        const updateTimer = () => {
            const remaining = Math.max(0, quote.expiresAt - Date.now())
            setTimeLeft(Math.floor(remaining / 1000))
        }

        updateTimer()
        const interval = setInterval(updateTimer, 1000)
        return () => clearInterval(interval)
    }, [quote?.expiresAt])

    const handleManualTotalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/[^0-9.,]/g, "")
        setManualTotal(value)
    }

    const handleManualSubmit = () => {
        const parsed = parseFloat(manualTotal.replace(",", "."))
        if (!isNaN(parsed) && parsed > 0) {
            useStore.setState({ cartTotal: parsed })
            generateQuote()
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    if (!prices) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="w-10 h-10 border-3 border-crypto-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-white/50 text-sm">Loading prices...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-5">
            {/* Store Info */}
            {storeName && (
                <div className="card">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <span className="text-lg">🛒</span>
                        </div>
                        <div className="flex-1">
                            <p className="text-white/50 text-xs">Shopping at</p>
                            <p className="text-white font-semibold">{storeName}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Cart Total Input */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Cart Total (EUR)
                </label>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">€</span>
                        <input
                            type="text"
                            value={cartTotal !== null ? cartTotal.toString() : manualTotal}
                            onChange={handleManualTotalChange}
                            placeholder="0.00"
                            className="input pl-8"
                        />
                    </div>
                    {!cartTotal && manualTotal && (
                        <button
                            onClick={handleManualSubmit}
                            className="btn-primary px-4"
                        >
                            Get Quote
                        </button>
                    )}
                </div>
                {cartTotal && (
                    <p className="text-white/40 text-xs mt-2">
                        ✓ Detected from page
                    </p>
                )}
            </div>

            {/* Quote Results */}
            {quote && (
                <>
                    {/* Fee Breakdown */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-white font-semibold">Fee Breakdown</h3>
                            {timeLeft > 0 && (
                                <span className={`text-xs ${timeLeft < 60 ? "text-red-400" : "text-white/40"}`}>
                                    Expires: {formatTime(timeLeft)}
                                </span>
                            )}
                        </div>

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-white/60">Cart Total</span>
                                <span className="text-white">{formatEurAmount(quote.cartTotal)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-white/60">Service Fee ({quote.feePercent}%)</span>
                                <span className="text-white">
                                    {formatEurAmount(quote.cartTotal * quote.feePercent / 100)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-white/60">Processing Fee</span>
                                <span className="text-white">{formatEurAmount(quote.feeFixed)}</span>
                            </div>
                            <div className="h-px bg-white/10 my-2" />
                            <div className="flex justify-between">
                                <span className="text-white font-semibold">Total</span>
                                <span className="text-xl font-bold gradient-text">
                                    {formatEurAmount(quote.totalWithFee)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Crypto Selection */}
                    <div className="card">
                        <h3 className="text-white font-semibold mb-3">Select Cryptocurrency</h3>

                        <div className="grid grid-cols-2 gap-3">
                            {(Object.keys(quote.cryptoAmounts) as CryptoType[]).map((crypto) => (
                                <button
                                    key={crypto}
                                    onClick={() => setSelectedCrypto(crypto)}
                                    className={`p-4 rounded-xl border transition-all ${selectedCrypto === crypto
                                            ? "border-crypto-primary bg-crypto-primary/10"
                                            : "border-white/10 hover:border-white/20 bg-white/5"
                                        }`}
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className={`w-8 h-8 rounded-full ${cryptoColors[crypto]} flex items-center justify-center`}>
                                            <span className="text-white text-sm">{cryptoIcons[crypto]}</span>
                                        </div>
                                        <span className="text-white font-medium">{crypto}</span>
                                    </div>
                                    <p className="text-white/80 font-mono text-sm">
                                        {formatCryptoAmount(quote.cryptoAmounts[crypto], crypto)}
                                    </p>
                                    <p className="text-white/40 text-xs mt-1">
                                        @ {formatEurAmount(quote.cryptoPrices[crypto])}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Continue Button */}
                    <button
                        onClick={() => setStep("payment")}
                        className="btn-primary w-full py-4 text-lg"
                    >
                        Continue with {selectedCrypto}
                        <svg
                            className="w-5 h-5 inline-block ml-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 8l4 4m0 0l-4 4m4-4H3"
                            />
                        </svg>
                    </button>

                    {/* Legal Disclaimer */}
                    <p className="text-white/30 text-xs text-center leading-relaxed">
                        {LEGAL.feeDisclosure}<br />
                        {LEGAL.riskWarning}
                    </p>
                </>
            )}
        </div>
    )
}
