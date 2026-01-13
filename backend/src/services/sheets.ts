import { google } from "googleapis"
import type { Order } from "../types.js"

// Google Sheets configuration
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]
const SHEET_RANGE = "Orders!A:R" // Columns A through R

// Column mapping
const COLUMNS = {
    ID: 0,
    CREATED_AT: 1,
    UPDATED_AT: 2,
    STATUS: 3,
    STORE_NAME: 4,
    STORE_URL: 5,
    ORDER_URL: 6,
    CART_TOTAL: 7,
    CURRENCY: 8,
    FEE_PERCENT: 9,
    FEE_FIXED: 10,
    TOTAL_WITH_FEE: 11,
    CRYPTO_TYPE: 12,
    CRYPTO_AMOUNT: 13,
    CRYPTO_PRICE: 14,
    TX_HASH: 15,
    CUSTOMER_EMAIL: 16,
    DELIVERY_ADDRESS: 17
}

// Get authenticated sheets client
async function getSheetsClient() {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
    const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n")

    if (!email || !key) {
        throw new Error("Google Sheets credentials not configured")
    }

    const auth = new google.auth.JWT(email, undefined, key, SCOPES)
    return google.sheets({ version: "v4", auth })
}

// Add order to sheet
export async function addOrderToSheet(order: Order): Promise<void> {
    try {
        const sheets = await getSheetsClient()
        const sheetId = process.env.GOOGLE_SHEET_ID

        if (!sheetId) {
            console.warn("GOOGLE_SHEET_ID not set, skipping sheets integration")
            return
        }

        const row = [
            order.id,
            order.createdAt,
            order.updatedAt,
            order.status,
            order.storeName,
            order.storeUrl,
            order.orderUrl || "",
            order.cartTotal,
            order.currency,
            order.feePercent,
            order.feeFixed,
            order.totalWithFee,
            order.cryptoType,
            order.cryptoAmount,
            order.cryptoPrice,
            order.txHash || "",
            order.customerEmail,
            order.deliveryAddress.replace(/\n/g, " | ")
        ]

        await sheets.spreadsheets.values.append({
            spreadsheetId: sheetId,
            range: SHEET_RANGE,
            valueInputOption: "USER_ENTERED",
            requestBody: {
                values: [row]
            }
        })

        console.log(`📊 Order ${order.id} added to Google Sheets`)
    } catch (error) {
        console.error("Failed to add order to sheets:", error)
        // Don't throw - sheets is optional
    }
}

// Get order from sheet by ID
export async function getOrderFromSheet(orderId: string): Promise<Order | null> {
    try {
        const sheets = await getSheetsClient()
        const sheetId = process.env.GOOGLE_SHEET_ID

        if (!sheetId) {
            console.warn("GOOGLE_SHEET_ID not set")
            return null
        }

        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: SHEET_RANGE
        })

        const rows = response.data.values || []

        // Find row with matching ID (skip header row)
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            if (row[COLUMNS.ID] === orderId) {
                return rowToOrder(row)
            }
        }

        return null
    } catch (error) {
        console.error("Failed to get order from sheets:", error)
        return null
    }
}

// Update order in sheet
export async function updateOrderInSheet(order: Order): Promise<void> {
    try {
        const sheets = await getSheetsClient()
        const sheetId = process.env.GOOGLE_SHEET_ID

        if (!sheetId) {
            console.warn("GOOGLE_SHEET_ID not set")
            return
        }

        // First, find the row number for this order
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: SHEET_RANGE
        })

        const rows = response.data.values || []
        let rowIndex = -1

        for (let i = 1; i < rows.length; i++) {
            if (rows[i][COLUMNS.ID] === order.id) {
                rowIndex = i + 1 // Sheets is 1-indexed
                break
            }
        }

        if (rowIndex === -1) {
            console.warn(`Order ${order.id} not found in sheet`)
            return
        }

        // Update the row
        const row = [
            order.id,
            order.createdAt,
            order.updatedAt,
            order.status,
            order.storeName,
            order.storeUrl,
            order.orderUrl || "",
            order.cartTotal,
            order.currency,
            order.feePercent,
            order.feeFixed,
            order.totalWithFee,
            order.cryptoType,
            order.cryptoAmount,
            order.cryptoPrice,
            order.txHash || "",
            order.customerEmail,
            order.deliveryAddress.replace(/\n/g, " | ")
        ]

        await sheets.spreadsheets.values.update({
            spreadsheetId: sheetId,
            range: `Orders!A${rowIndex}:R${rowIndex}`,
            valueInputOption: "USER_ENTERED",
            requestBody: {
                values: [row]
            }
        })

        console.log(`📊 Order ${order.id} updated in Google Sheets`)
    } catch (error) {
        console.error("Failed to update order in sheets:", error)
    }
}

// Convert sheet row to Order object
function rowToOrder(row: string[]): Order {
    return {
        id: row[COLUMNS.ID],
        createdAt: row[COLUMNS.CREATED_AT],
        updatedAt: row[COLUMNS.UPDATED_AT],
        status: row[COLUMNS.STATUS] as Order["status"],
        storeName: row[COLUMNS.STORE_NAME],
        storeUrl: row[COLUMNS.STORE_URL],
        orderUrl: row[COLUMNS.ORDER_URL] || undefined,
        cartTotal: parseFloat(row[COLUMNS.CART_TOTAL]),
        currency: row[COLUMNS.CURRENCY],
        feePercent: parseFloat(row[COLUMNS.FEE_PERCENT]),
        feeFixed: parseFloat(row[COLUMNS.FEE_FIXED]),
        totalWithFee: parseFloat(row[COLUMNS.TOTAL_WITH_FEE]),
        cryptoType: row[COLUMNS.CRYPTO_TYPE] as Order["cryptoType"],
        cryptoAmount: parseFloat(row[COLUMNS.CRYPTO_AMOUNT]),
        cryptoPrice: parseFloat(row[COLUMNS.CRYPTO_PRICE]),
        walletAddress: "", // Not stored in sheet
        txHash: row[COLUMNS.TX_HASH] || undefined,
        customerEmail: row[COLUMNS.CUSTOMER_EMAIL],
        deliveryAddress: row[COLUMNS.DELIVERY_ADDRESS].replace(/ \| /g, "\n")
    }
}
