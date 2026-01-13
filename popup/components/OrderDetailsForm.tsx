import { useState } from "react"
import { useStore } from "~/lib/store"
import { submitOrder } from "~/lib/api/backend"
import { formatCryptoAmount } from "~/lib/api/coingecko"
import type { OrderSubmission } from "~/lib/types"

export default function OrderDetailsForm() {
    const {
        quote,
        selectedCrypto,
        txHash,
        setTxHash,
        customerEmail,
        setCustomerEmail,
        deliveryAddress,
        setDeliveryAddress,
        notes,
        setNotes,
        storeUrl,
        storeName,
        setStep,
        setLoading,
        setError,
        addOrder,
        setCurrentOrderId
    } = useStore()

    const [orderUrl, setOrderUrl] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

    if (!quote) {
        setStep("quote")
        return null
    }

    const amount = quote.cryptoAmounts[selectedCrypto]

    const validate = (): boolean => {
        const errors: Record<string, string> = {}

        if (!txHash.trim()) {
            errors.txHash = "Transaction hash is required"
        } else if (txHash.length < 10) {
            errors.txHash = "Invalid transaction hash"
        }

        if (!customerEmail.trim()) {
            errors.email = "Email is required for updates"
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
            errors.email = "Invalid email format"
        }

        if (!deliveryAddress.trim()) {
            errors.address = "Delivery address is required"
        } else if (deliveryAddress.length < 20) {
            errors.address = "Please enter a complete address"
        }

        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async () => {
        if (!validate()) return

        setIsSubmitting(true)
        setLoading(true)
        setError(null)

        const submission: OrderSubmission = {
            storeUrl,
            storeName,
            orderUrl: orderUrl || undefined,
            cartTotal: quote.cartTotal,
            currency: quote.currency,
            cryptoType: selectedCrypto,
            cryptoAmount: amount,
            txHash: txHash.trim(),
            customerEmail: customerEmail.trim(),
            deliveryAddress: deliveryAddress.trim(),
            notes: notes.trim() || undefined
        }

        try {
            const result = await submitOrder(submission)

            if (result.success && result.data) {
                addOrder(result.data)
                setCurrentOrderId(result.data.id)
                setStep("confirmation")
            } else {
                setError(result.error || "Failed to submit order")
            }
        } catch (err) {
            setError("Network error. Please try again.")
        } finally {
            setIsSubmitting(false)
            setLoading(false)
        }
    }

    return (
        <div className="space-y-5">
            {/* Payment Summary */}
            <div className="card">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-white/60 text-xs">Payment sent</p>
                        <p className="text-white font-semibold">
                            {formatCryptoAmount(amount, selectedCrypto)} {selectedCrypto}
                        </p>
                    </div>
                    <div className="badge badge-pending">Verifying...</div>
                </div>
            </div>

            {/* Transaction Hash */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Transaction Hash <span className="text-red-400">*</span>
                </label>
                <input
                    type="text"
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    placeholder="0x..."
                    className={`input font-mono text-sm ${validationErrors.txHash ? "border-red-500" : ""}`}
                />
                {validationErrors.txHash && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.txHash}</p>
                )}
                <p className="text-white/40 text-xs mt-2">
                    Find this in your wallet's transaction history
                </p>
            </div>

            {/* Order URL (Optional) */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Order Confirmation URL <span className="text-white/40">(Optional)</span>
                </label>
                <input
                    type="url"
                    value={orderUrl}
                    onChange={(e) => setOrderUrl(e.target.value)}
                    placeholder="https://amazon.de/your-order/..."
                    className="input text-sm"
                />
                <p className="text-white/40 text-xs mt-2">
                    Link to your order confirmation page if available
                </p>
            </div>

            {/* Email */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Email Address <span className="text-red-400">*</span>
                </label>
                <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`input ${validationErrors.email ? "border-red-500" : ""}`}
                />
                {validationErrors.email && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
                )}
                <p className="text-white/40 text-xs mt-2">
                    We'll send status updates to this email
                </p>
            </div>

            {/* Delivery Address */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Delivery Address <span className="text-red-400">*</span>
                </label>
                <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Full name&#10;Street address&#10;City, Postal code&#10;Country"
                    rows={4}
                    className={`input resize-none ${validationErrors.address ? "border-red-500" : ""}`}
                />
                {validationErrors.address && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.address}</p>
                )}
            </div>

            {/* Notes */}
            <div className="card">
                <label className="block text-white/70 text-sm mb-2">
                    Additional Notes <span className="text-white/40">(Optional)</span>
                </label>
                <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special instructions..."
                    rows={2}
                    className="input resize-none"
                />
            </div>

            {/* Submit Button */}
            <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`btn-primary w-full py-4 ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
            >
                {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Submitting...
                    </span>
                ) : (
                    <>
                        Submit Order Request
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
                                d="M5 13l4 4L19 7"
                            />
                        </svg>
                    </>
                )}
            </button>

            {/* Back link */}
            <button
                onClick={() => setStep("payment")}
                className="w-full text-center text-white/50 text-sm hover:text-white/70 transition-colors"
            >
                ← Back to payment
            </button>
        </div>
    )
}
