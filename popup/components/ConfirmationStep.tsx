import { useStore } from "~/lib/store"
import { formatCryptoAmount, formatEurAmount } from "~/lib/api/coingecko"

export default function ConfirmationStep() {
    const {
        quote,
        selectedCrypto,
        txHash,
        customerEmail,
        currentOrderId,
        storeName,
        setStep,
        reset
    } = useStore()

    if (!quote || !currentOrderId) {
        setStep("quote")
        return null
    }

    const amount = quote.cryptoAmounts[selectedCrypto]

    const handleNewOrder = () => {
        reset()
        setStep("quote")
    }

    const handleViewStatus = () => {
        setStep("status")
    }

    return (
        <div className="space-y-5 text-center">
            {/* Success Animation */}
            <div className="py-6">
                <div
                    className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 animate-pulse-glow"
                    style={{
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    }}
                >
                    <svg
                        className="w-10 h-10 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </div>

                <h2 className="text-2xl font-bold text-white mb-2">
                    Order Submitted!
                </h2>
                <p className="text-white/60">
                    Your order request has been received
                </p>
            </div>

            {/* Order Summary Card */}
            <div className="card text-left">
                <h3 className="text-white font-semibold mb-4 pb-2 border-b border-white/10">
                    Order Summary
                </h3>

                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-white/60">Order ID</span>
                        <span className="text-white font-mono text-xs">
                            {currentOrderId.slice(0, 8)}...
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-white/60">Store</span>
                        <span className="text-white">{storeName}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-white/60">Cart Total</span>
                        <span className="text-white">{formatEurAmount(quote.cartTotal)}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-white/60">Payment</span>
                        <span className="text-white">
                            {formatCryptoAmount(amount, selectedCrypto)} {selectedCrypto}
                        </span>
                    </div>

                    <div className="h-px bg-white/10 my-2" />

                    <div className="flex justify-between">
                        <span className="text-white/60">Status</span>
                        <span className="badge badge-pending">Verifying Payment</span>
                    </div>
                </div>
            </div>

            {/* Transaction Hash */}
            <div className="card text-left">
                <p className="text-white/60 text-xs mb-2">Transaction Hash</p>
                <p className="text-white font-mono text-xs break-all bg-white/5 p-2 rounded-lg">
                    {txHash}
                </p>
            </div>

            {/* What's Next */}
            <div className="card text-left">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-crypto-primary/20 flex items-center justify-center text-xs text-crypto-primary">
                        📋
                    </span>
                    What's Next?
                </h4>

                <ol className="space-y-3 text-white/70 text-sm">
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs flex-shrink-0">
                            ✓
                        </span>
                        <span>We verify your crypto payment</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-xs flex-shrink-0">
                            2
                        </span>
                        <span>Our team purchases your order with fiat</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-xs flex-shrink-0">
                            3
                        </span>
                        <span>Order ships to your address</span>
                    </li>
                    <li className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-xs flex-shrink-0">
                            4
                        </span>
                        <span>You receive status updates via email</span>
                    </li>
                </ol>
            </div>

            {/* Email Notice */}
            <div className="p-3 rounded-xl bg-crypto-primary/10 border border-crypto-primary/20">
                <p className="text-crypto-primary text-sm">
                    📧 Updates will be sent to <strong>{customerEmail}</strong>
                </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
                <button
                    onClick={handleViewStatus}
                    className="btn-primary w-full py-4"
                >
                    Track Order Status
                </button>

                <button
                    onClick={handleNewOrder}
                    className="btn-secondary w-full"
                >
                    Start New Order
                </button>
            </div>
        </div>
    )
}
