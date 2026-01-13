import { API_CONFIG } from "../constants";
import type { ApiResponse, Order, OrderSubmission, OrderStatus } from "../types";

/**
 * Submit a new order to the backend
 */
export async function submitOrder(order: OrderSubmission): Promise<ApiResponse<Order>> {
    try {
        const response = await fetch(`${API_CONFIG.backendUrl}/api/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || `Server error: ${response.status}`
            };
        }

        return {
            success: true,
            data: data.order
        };
    } catch (error) {
        console.error("Failed to submit order:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Network error"
        };
    }
}

/**
 * Get order status by ID
 */
export async function getOrderStatus(orderId: string): Promise<ApiResponse<Order>> {
    try {
        const response = await fetch(`${API_CONFIG.backendUrl}/api/orders/${orderId}`);
        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || `Server error: ${response.status}`
            };
        }

        return {
            success: true,
            data: data.order
        };
    } catch (error) {
        console.error("Failed to get order status:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Network error"
        };
    }
}

/**
 * Get all orders for a customer email
 */
export async function getOrdersByEmail(email: string): Promise<ApiResponse<Order[]>> {
    try {
        const response = await fetch(
            `${API_CONFIG.backendUrl}/api/orders?email=${encodeURIComponent(email)}`
        );
        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || `Server error: ${response.status}`
            };
        }

        return {
            success: true,
            data: data.orders
        };
    } catch (error) {
        console.error("Failed to get orders:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Network error"
        };
    }
}

/**
 * Verify a transaction hash
 */
export async function verifyTransaction(
    txHash: string,
    expectedAmount: number,
    cryptoType: string
): Promise<ApiResponse<{ verified: boolean; amount?: number }>> {
    try {
        const response = await fetch(`${API_CONFIG.backendUrl}/api/verify`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ txHash, expectedAmount, cryptoType })
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                error: data.error || `Server error: ${response.status}`
            };
        }

        return {
            success: true,
            data: {
                verified: data.verified,
                amount: data.amount
            }
        };
    } catch (error) {
        console.error("Failed to verify transaction:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Network error"
        };
    }
}
