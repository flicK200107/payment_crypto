import { useStore } from "~/lib/store"
import { EXTENSION_NAME } from "~/lib/constants"

export default function Header() {
    const { currentStep, setStep, orders } = useStore()

    const hasOrders = orders.length > 0

    return (
        <header className="p-4 border-b border-white/5">
            <div className="flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{
                            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #10b981 100%)"
                        }}
                    >
                        <span className="text-xl">₿</span>
                    </div>
                    <div>
                        <h1 className="text-white font-bold text-lg leading-tight">
                            {EXTENSION_NAME}
                        </h1>
                        <p className="text-white/40 text-xs">Pay with crypto</p>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center gap-2">
                    {currentStep !== "quote" && currentStep !== "status" && (
                        <button
                            onClick={() => setStep("quote")}
                            className="p-2 rounded-lg hover:bg-white/5 transition-colors group"
                            title="Back to Quote"
                        >
                            <svg
                                className="w-5 h-5 text-white/60 group-hover:text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                        </button>
                    )}

                    {hasOrders && (
                        <button
                            onClick={() => setStep("status")}
                            className={`p-2 rounded-lg transition-colors ${currentStep === "status"
                                    ? "bg-crypto-primary/20 text-crypto-primary"
                                    : "hover:bg-white/5 text-white/60 hover:text-white"
                                }`}
                            title="Order History"
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </header>
    )
}
