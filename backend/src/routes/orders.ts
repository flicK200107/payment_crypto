import { Router } from "express"
import { v4 as uuidv4 } from "uuid"
import { OrderSubmissionSchema, FEE_PERCENT, FEE_FIXED, type Order } from "../types.js"
import { addOrderToSheet, getOrderFromSheet, updateOrderInSheet } from "../services/sheets.js"
import { sendOrderNotification, sendStatusUpdateEmail } from "../services/email.js"

const router = Router()

// Wallet addresses (should match extension)
const WALLET_ADDRESSES: Record<string, string> = {
    USDT: "0x742d35Cc6634C0532925a3b844Bc9e7595f00000",
    ETH: "0x742d35Cc6634C0532925a3b844Bc9e7595f00000",
    SOL: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    BTC: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh"
}

// Create new order
router.post("/", async (req, res, next) => {
    try {
        const validation = OrderSubmissionSchema.safeParse(req.body)

        if (!validation.success) {
            return res.status(400).json({
                error: "Validation failed",
                details: validation.error.flatten()
            })
        }

        const submission = validation.data

        // Calculate fees
        const feeAmount = (submission.cartTotal * FEE_PERCENT / 100) + FEE_FIXED
        const totalWithFee = submission.cartTotal + feeAmount

        // Create order
        const order: Order = {
            id: uuidv4(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "pending_payment",

            storeName: submission.storeName,
            storeUrl: submission.storeUrl,
            orderUrl: submission.orderUrl,
            cartTotal: submission.cartTotal,
            currency: submission.currency,

            feePercent: FEE_PERCENT,
            feeFixed: FEE_FIXED,
            totalWithFee,

            cryptoType: submission.cryptoType,
            cryptoAmount: submission.cryptoAmount,
            cryptoPrice: totalWithFee / submission.cryptoAmount,
            walletAddress: WALLET_ADDRESSES[submission.cryptoType],
            txHash: submission.txHash,

            customerEmail: submission.customerEmail,
            deliveryAddress: submission.deliveryAddress,
            notes: submission.notes
        }

        // Add to Google Sheets
        await addOrderToSheet(order)

        // Send notification to team
        await sendOrderNotification(order)

        console.log(`✅ Order created: ${order.id}`)

        res.status(201).json({
            success: true,
            order
        })
    } catch (error) {
        next(error)
    }
})

// Get order by ID
router.get("/:id", async (req, res, next) => {
    try {
        const { id } = req.params

        const order = await getOrderFromSheet(id)

        if (!order) {
            return res.status(404).json({ error: "Order not found" })
        }

        res.json({
            success: true,
            order
        })
    } catch (error) {
        next(error)
    }
})

// Get orders by email
router.get("/", async (req, res, next) => {
    try {
        const { email } = req.query

        if (!email || typeof email !== "string") {
            return res.status(400).json({ error: "Email parameter required" })
        }

        // For now, return empty array - would need to search sheets
        // TODO: Implement email-based lookup
        res.json({
            success: true,
            orders: []
        })
    } catch (error) {
        next(error)
    }
})

// Update order status (team only - would need auth)
router.put("/:id", async (req, res, next) => {
    try {
        const { id } = req.params
        const { status } = req.body

        // TODO: Add authentication for team members

        const order = await getOrderFromSheet(id)

        if (!order) {
            return res.status(404).json({ error: "Order not found" })
        }

        // Update status
        order.status = status
        order.updatedAt = new Date().toISOString()

        await updateOrderInSheet(order)

        // Send status update email to customer
        await sendStatusUpdateEmail(order)

        console.log(`📝 Order ${id} updated to: ${status}`)

        res.json({
            success: true,
            order
        })
    } catch (error) {
        next(error)
    }
})

export default router
