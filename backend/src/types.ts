import { z } from "zod"

export const OrderSubmissionSchema = z.object({
    storeUrl: z.string().url(),
    storeName: z.string().min(1),
    orderUrl: z.string().url().optional(),
    cartTotal: z.number().positive(),
    currency: z.string().default("EUR"),
    cryptoType: z.enum(["USDT", "ETH", "SOL", "BTC"]),
    cryptoAmount: z.number().positive(),
    txHash: z.string().min(10),
    customerEmail: z.string().email(),
    deliveryAddress: z.string().min(20),
    notes: z.string().optional(),
    screenshotBase64: z.string().optional()
})

export type OrderSubmission = z.infer<typeof OrderSubmissionSchema>

export const OrderStatusSchema = z.enum([
    "pending_payment",
    "payment_received",
    "processing",
    "purchased",
    "shipped",
    "delivered",
    "cancelled",
    "refunded"
])

export type OrderStatus = z.infer<typeof OrderStatusSchema>

export interface Order {
    id: string
    createdAt: string
    updatedAt: string
    status: OrderStatus

    storeName: string
    storeUrl: string
    orderUrl?: string
    cartTotal: number
    currency: string

    feePercent: number
    feeFixed: number
    totalWithFee: number

    cryptoType: "USDT" | "ETH" | "SOL" | "BTC"
    cryptoAmount: number
    cryptoPrice: number
    walletAddress: string
    txHash?: string

    customerEmail: string
    deliveryAddress: string
    notes?: string
    screenshotUrl?: string
}

export const FEE_PERCENT = 5
export const FEE_FIXED = 10
