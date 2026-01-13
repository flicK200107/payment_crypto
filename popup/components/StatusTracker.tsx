import { useEffect, useState } from "react"
import { useStore } from "~/lib/store"
import { getOrderStatus } from "~/lib/api/backend"
import { formatEurAmount, formatCryptoAmount } from "~/lib/api/coingecko"
import type { Order, OrderStatus } from "~/lib/types"

const statusConfig: Record<OrderStatus, {
    label: string;
    color: string;
    icon: string;
    step: number;
}> = {
    pending_payment: { label: "Pending Payment", color: "badge-pending", icon: "⏳", step: 0 },
    payment_received: { label: "Payment Received", color: "badge-processing", icon: "✓", step: 1 },
    processing: { label: "Processing", color: "badge-processing", icon: "🔄", step: 2 },
    purchased: { label: "Purchased", color: "badge-processing", icon: "🛒", step: 3 },
    shipped: { label: "Shipped", color: "badge-success", icon: "📦", step: 4 },
    delivered: { label: "Delivered", color: "badge-success", icon: "🎉", step: 5 },
    cancelled: { label: "Cancelled", color: "badge-error", icon: "✕", step: -1 },
    refunded: { label: "Refunded", color: "badge-pending", icon: "↩", step: -1 }
}

export default function StatusTracker() {
    const { orders, currentOrderId, setCurrentOrderId, setStep, reset } = useStore()
    const [refreshing, setRefreshing] = useState(false)
    const [updatedOrders, setUpdatedOrders] = useState<Order[]>(orders)

    // Auto-refresh orders periodically
    useEffect(() => {
        const refreshOrders = async () => {
            setRefreshing(true)

            for (const order of orders) {
                try {
                    const result = await getOrderStatus(order.id)
                    if (result.success && result.data) {
                        setUpdatedOrders(prev =>
                            prev.map(o => o.id === result.data!.id ? result.data! : o)
                        )
                    }
                } catch (e) {
                    console.error("Failed to refresh order:", e)
                }
            }

            setRefreshing(false)
        }

        refreshOrders()
        const interval = setInterval(refreshOrders, 30000) // Refresh every 30s
        return () => clearInterval(interval)
    }, [orders])

    const selectedOrder = currentOrderId
        ? updatedOrders.find(o => o.id === currentOrderId)
        : null

    const handleNewOrder = () => {
        reset()
        setStep("quote")
    }

    if (updatedOrders.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                    <span className="text-3xl">📋</span>
                </div>
                <h3 className="text-white font-semibold mb-2">No Orders Yet</h3>
                <p className="text-white/60 text-sm mb-6">
                    Your order history will appear here
                </p>
                <button
                    onClick={handleNewOrder}
                    className="btn-primary"
                >
                    Start Shopping
                </button>
            </div>
        )
    }

    // Detailed view for selected order
    if (selectedOrder) {
        const status = statusConfig[selectedOrder.status]
        const progress = Math.max(0, (status.step / 5) * 100)

        return (
            <div className="space-y-5">
                {/* Back to list */}
                <button
                    onClick={() => setCurrentOrderId(null)}
                    className="text-white/60 text-sm hover:text-white transition-colors flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    All Orders
                </button>

                {/* Order Header */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-white/50 text-xs">Order ID</p>
                            <p className="text-white font-mono text-sm">{selectedOrder.id.slice(0, 12)}...</p>
                        </div>
                        <span className={`badge ${status.color}`}>
                            {status.icon} {status.label}
                        </span>
                    </div>

                    {/* Progress Bar */}
                    {status.step >= 0 && (
                        <div className="space-y-2">
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                        width: `${progress}%`,
                                        background: "linear-gradient(90deg, #6366f1 0%, #10b981 100%)"
                                    }}
                                />
                            </div>
                            <div className="flex justify-between text-xs text-white/40">
                                <span>Received</span>
                                <span>Processing</span>
                                <span>Shipped</span>
                                <span>Delivered</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Order Details */}
                <div className="card">
                    <h4 className="text-white font-semibold mb-3">Order Details</h4>

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-white/60">Store</span>
                            <span className="text-white">{selectedOrder.storeName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-white/60">Cart Total</span>
                            <span className="text-white">{formatEurAmount(selectedOrder.cartTotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-white/60">Total Paid</span>
                            <span className="text-white">{formatEurAmount(selectedOrder.totalWithFee)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-white/60">Payment</span>
                            <span className="text-white">
                                {formatCryptoAmount(selectedOrder.cryptoAmount, selectedOrder.cryptoType)} {selectedOrder.cryptoType}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-white/60">Created</span>
                            <span className="text-white">
                                {new Date(selectedOrder.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Transaction */}
                {selectedOrder.txHash && (
                    <div className="card">
                        <p className="text-white/60 text-xs mb-2">Transaction Hash</p>
                        <p className="text-white font-mono text-xs break-all bg-white/5 p-2 rounded-lg">
                            {selectedOrder.txHash}
                        </p>
                    </div>
                )}

                {/* Delivery Address */}
                <div className="card">
                    <p className="text-white/60 text-xs mb-2">Delivery Address</p>
                    <p className="text-white text-sm whitespace-pre-line">
                        {selectedOrder.deliveryAddress}
                    </p>
                </div>

                {/* Refresh */}
                <button
                    onClick={() => window.location.reload()}
                    className="btn-secondary w-full flex items-center justify-center gap-2"
                    disabled={refreshing}
                >
                    {refreshing ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            Refreshing...
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh Status
                        </>
                    )}
                </button>
            </div>
        )
    }

    // Order List View
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-white font-semibold">Order History</h3>
                {refreshing && (
                    <div className="w-4 h-4 border-2 border-crypto-primary border-t-transparent rounded-full animate-spin" />
                )}
            </div>

            {updatedOrders.map((order) => {
                const status = statusConfig[order.status]

                return (
                    <button
                        key={order.id}
                        onClick={() => setCurrentOrderId(order.id)}
                        className="card w-full text-left hover:border-crypto-primary/30 transition-colors"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">{order.storeName}</span>
                            <span className={`badge ${status.color} text-xs`}>
                                {status.icon} {status.label}
                            </span>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                            <span className="text-white/60">
                                {formatEurAmount(order.cartTotal)}
                            </span>
                            <span className="text-white/40 text-xs">
                                {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </button>
                )
            })}

            <button
                onClick={handleNewOrder}
                className="btn-primary w-full mt-4"
            >
                New Order
            </button>
        </div>
    )
}
