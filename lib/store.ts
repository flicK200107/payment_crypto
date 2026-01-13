import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { CryptoPrices, CryptoType, Order, Quote } from "./types"
import { FEE_FIXED_EUR, FEE_PERCENT, WALLET_ADDRESSES, QUOTE_EXPIRY_MS } from "./constants"
import { calculateCryptoAmount } from "./api/coingecko"

interface StoreState {
    // Current session
    cartTotal: number | null
    storeName: string
    storeUrl: string

    // Quote
    quote: Quote | null
    selectedCrypto: CryptoType
    prices: CryptoPrices | null

    // Order flow
    currentStep: "quote" | "payment" | "details" | "confirmation" | "status"
    txHash: string
    customerEmail: string
    deliveryAddress: string
    notes: string

    // Orders history
    orders: Order[]
    currentOrderId: string | null

    // UI state
    isLoading: boolean
    error: string | null

    // Actions
    setCartData: (total: number, store: string, url: string) => void
    setPrices: (prices: CryptoPrices) => void
    generateQuote: () => void
    setSelectedCrypto: (crypto: CryptoType) => void
    setStep: (step: StoreState["currentStep"]) => void
    setTxHash: (hash: string) => void
    setCustomerEmail: (email: string) => void
    setDeliveryAddress: (address: string) => void
    setNotes: (notes: string) => void
    addOrder: (order: Order) => void
    setCurrentOrderId: (id: string | null) => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    reset: () => void
}

const initialState = {
    cartTotal: null,
    storeName: "",
    storeUrl: "",
    quote: null,
    selectedCrypto: "USDT" as CryptoType,
    prices: null,
    currentStep: "quote" as const,
    txHash: "",
    customerEmail: "",
    deliveryAddress: "",
    notes: "",
    orders: [],
    currentOrderId: null,
    isLoading: false,
    error: null
}

export const useStore = create<StoreState>()(
    persist(
        (set, get) => ({
            ...initialState,

            setCartData: (total, store, url) => set({
                cartTotal: total,
                storeName: store,
                storeUrl: url,
                quote: null // Reset quote when cart changes
            }),

            setPrices: (prices) => set({ prices }),

            generateQuote: () => {
                const { cartTotal, prices } = get()
                if (!cartTotal || !prices) return

                const feeAmount = (cartTotal * FEE_PERCENT / 100) + FEE_FIXED_EUR
                const totalWithFee = cartTotal + feeAmount

                const cryptoAmounts: Record<CryptoType, number> = {
                    USDT: calculateCryptoAmount(totalWithFee, "USDT", prices),
                    ETH: calculateCryptoAmount(totalWithFee, "ETH", prices),
                    SOL: calculateCryptoAmount(totalWithFee, "SOL", prices),
                    BTC: calculateCryptoAmount(totalWithFee, "BTC", prices)
                }

                set({
                    quote: {
                        cartTotal,
                        currency: "EUR",
                        feePercent: FEE_PERCENT,
                        feeFixed: FEE_FIXED_EUR,
                        totalWithFee,
                        cryptoPrices: prices,
                        cryptoAmounts,
                        expiresAt: Date.now() + QUOTE_EXPIRY_MS
                    }
                })
            },

            setSelectedCrypto: (crypto) => set({ selectedCrypto: crypto }),

            setStep: (step) => set({ currentStep: step }),

            setTxHash: (hash) => set({ txHash: hash }),

            setCustomerEmail: (email) => set({ customerEmail: email }),

            setDeliveryAddress: (address) => set({ deliveryAddress: address }),

            setNotes: (notes) => set({ notes }),

            addOrder: (order) => set((state) => ({
                orders: [order, ...state.orders]
            })),

            setCurrentOrderId: (id) => set({ currentOrderId: id }),

            setLoading: (loading) => set({ isLoading: loading }),

            setError: (error) => set({ error }),

            reset: () => set({
                ...initialState,
                orders: get().orders, // Keep order history
                customerEmail: get().customerEmail // Keep email for convenience
            })
        }),
        {
            name: "crypto-checkout-storage",
            partialize: (state) => ({
                orders: state.orders,
                customerEmail: state.customerEmail
            })
        }
    )
)
