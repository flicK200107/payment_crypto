import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import ordersRouter from "./routes/orders.js"
import verifyRouter from "./routes/verify.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors({
    origin: [
        "chrome-extension://*",
        "http://localhost:*",
        "https://localhost:*"
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json({ limit: "10mb" })) // Allow larger payloads for screenshots

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// API Routes
app.use("/api/orders", ordersRouter)
app.use("/api/verify", verifyRouter)

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Error:", err)
    res.status(err.status || 500).json({
        error: err.message || "Internal server error"
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: "Not found" })
})

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Crypto Checkout API running on port ${PORT}`)
    console.log(`📊 Health check: http://localhost:${PORT}/health`)
})

export default app
