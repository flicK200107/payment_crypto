import nodemailer from "nodemailer"
import type { Order } from "../types.js"

// Create transporter
function getTransporter() {
    const host = process.env.SMTP_HOST
    const port = parseInt(process.env.SMTP_PORT || "587")
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS

    if (!host || !user || !pass) {
        console.warn("SMTP not configured, emails will be logged only")
        return null
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
    })
}

// Send new order notification to team
export async function sendOrderNotification(order: Order): Promise<void> {
    const transporter = getTransporter()
    const teamEmail = process.env.TEAM_EMAIL
    const from = process.env.EMAIL_FROM || "Crypto Checkout <noreply@cryptocheckout.com>"

    const subject = `🆕 New Order: ${order.storeName} - €${order.cartTotal.toFixed(2)}`

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1;">New Crypto Checkout Order</h2>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Order Details</h3>
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Store:</strong> ${order.storeName}</p>
        <p><strong>Store URL:</strong> <a href="${order.storeUrl}">${order.storeUrl}</a></p>
        ${order.orderUrl ? `<p><strong>Order URL:</strong> <a href="${order.orderUrl}">${order.orderUrl}</a></p>` : ""}
      </div>
      
      <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Payment</h3>
        <p><strong>Cart Total:</strong> €${order.cartTotal.toFixed(2)}</p>
        <p><strong>Total with Fees:</strong> €${order.totalWithFee.toFixed(2)}</p>
        <p><strong>Crypto:</strong> ${order.cryptoAmount} ${order.cryptoType}</p>
        <p><strong>TX Hash:</strong> <code style="background: #ddd; padding: 2px 6px; border-radius: 4px;">${order.txHash}</code></p>
      </div>
      
      <div style="background: #fff3e0; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Customer</h3>
        <p><strong>Email:</strong> ${order.customerEmail}</p>
        <p><strong>Delivery Address:</strong></p>
        <pre style="background: #fff; padding: 10px; border-radius: 4px;">${order.deliveryAddress}</pre>
        ${order.notes ? `<p><strong>Notes:</strong> ${order.notes}</p>` : ""}
      </div>
      
      <div style="text-align: center; margin-top: 30px;">
        <p style="color: #666;">Please verify the payment and process this order.</p>
      </div>
    </div>
  `

    if (!transporter || !teamEmail) {
        console.log("📧 [Email Log - Team Notification]")
        console.log(`To: ${teamEmail || "NOT_SET"}`)
        console.log(`Subject: ${subject}`)
        console.log("---")
        return
    }

    try {
        await transporter.sendMail({
            from,
            to: teamEmail,
            subject,
            html
        })
        console.log(`📧 Team notification sent for order ${order.id}`)
    } catch (error) {
        console.error("Failed to send team notification:", error)
    }
}

// Send status update to customer
export async function sendStatusUpdateEmail(order: Order): Promise<void> {
    const transporter = getTransporter()
    const from = process.env.EMAIL_FROM || "Crypto Checkout <noreply@cryptocheckout.com>"

    const statusMessages: Record<string, { subject: string; message: string }> = {
        payment_received: {
            subject: "✅ Payment Received!",
            message: "We've received your crypto payment and are now processing your order."
        },
        processing: {
            subject: "🔄 Order Processing",
            message: "Your order is being processed. We're preparing to purchase your items."
        },
        purchased: {
            subject: "🛒 Items Purchased!",
            message: "Great news! We've completed the purchase from the store. Your order is on its way!"
        },
        shipped: {
            subject: "📦 Order Shipped!",
            message: "Your order has been shipped! Keep an eye on your mailbox."
        },
        delivered: {
            subject: "🎉 Order Delivered!",
            message: "Your order has been delivered. Thank you for using Crypto Checkout!"
        },
        cancelled: {
            subject: "❌ Order Cancelled",
            message: "Your order has been cancelled. Please contact support for more information."
        },
        refunded: {
            subject: "↩️ Order Refunded",
            message: "Your order has been refunded. The crypto will be returned to your wallet."
        }
    }

    const statusInfo = statusMessages[order.status]
    if (!statusInfo) return

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1;">${statusInfo.subject}</h2>
      
      <p>${statusInfo.message}</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Order Summary</h3>
        <p><strong>Order ID:</strong> ${order.id.slice(0, 8)}...</p>
        <p><strong>Store:</strong> ${order.storeName}</p>
        <p><strong>Amount:</strong> €${order.cartTotal.toFixed(2)}</p>
        <p><strong>Status:</strong> <span style="color: #6366f1;">${order.status.replace(/_/g, " ").toUpperCase()}</span></p>
      </div>
      
      <p style="color: #666; font-size: 14px;">
        If you have any questions, please reply to this email.
      </p>
    </div>
  `

    if (!transporter) {
        console.log("📧 [Email Log - Status Update]")
        console.log(`To: ${order.customerEmail}`)
        console.log(`Subject: ${statusInfo.subject}`)
        console.log("---")
        return
    }

    try {
        await transporter.sendMail({
            from,
            to: order.customerEmail,
            subject: `Crypto Checkout: ${statusInfo.subject}`,
            html
        })
        console.log(`📧 Status update sent to ${order.customerEmail}`)
    } catch (error) {
        console.error("Failed to send status update:", error)
    }
}
