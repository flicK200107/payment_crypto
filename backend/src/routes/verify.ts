import { Router } from "express"

const router = Router()

// Verify transaction
router.post("/", async (req, res, next) => {
    try {
        const { txHash, expectedAmount, cryptoType } = req.body

        if (!txHash || !cryptoType) {
            return res.status(400).json({ error: "txHash and cryptoType required" })
        }

        let verified = false
        let actualAmount: number | undefined

        switch (cryptoType) {
            case "ETH":
            case "USDT":
                const ethResult = await verifyEthereumTx(txHash)
                verified = ethResult.verified
                actualAmount = ethResult.amount
                break

            case "SOL":
                const solResult = await verifySolanaTx(txHash)
                verified = solResult.verified
                actualAmount = solResult.amount
                break

            case "BTC":
                // BTC verification would use blockchain.info or similar
                // For now, mark as requiring manual verification
                verified = false
                break
        }

        res.json({
            success: true,
            verified,
            amount: actualAmount,
            requiresManualVerification: cryptoType === "BTC" || !verified
        })
    } catch (error) {
        next(error)
    }
})

// Ethereum transaction verification
async function verifyEthereumTx(txHash: string): Promise<{ verified: boolean; amount?: number }> {
    const apiKey = process.env.ETHERSCAN_API_KEY

    if (!apiKey) {
        console.warn("ETHERSCAN_API_KEY not set, skipping verification")
        return { verified: false }
    }

    try {
        const url = `https://api.etherscan.io/api?module=transaction&action=gettxreceiptstatus&txhash=${txHash}&apikey=${apiKey}`
        const response = await fetch(url)
        const data = await response.json()

        if (data.status === "1" && data.result?.status === "1") {
            // Transaction was successful
            // Get transaction details for amount
            const detailUrl = `https://api.etherscan.io/api?module=proxy&action=eth_getTransactionByHash&txhash=${txHash}&apikey=${apiKey}`
            const detailResponse = await fetch(detailUrl)
            const detailData = await detailResponse.json()

            if (detailData.result?.value) {
                const weiValue = parseInt(detailData.result.value, 16)
                const ethValue = weiValue / 1e18
                return { verified: true, amount: ethValue }
            }

            return { verified: true }
        }

        return { verified: false }
    } catch (error) {
        console.error("Etherscan verification failed:", error)
        return { verified: false }
    }
}

// Solana transaction verification
async function verifySolanaTx(txHash: string): Promise<{ verified: boolean; amount?: number }> {
    try {
        const url = `https://public-api.solscan.io/transaction/${txHash}`
        const response = await fetch(url, {
            headers: {
                "Accept": "application/json"
            }
        })

        if (!response.ok) {
            return { verified: false }
        }

        const data = await response.json()

        if (data.status === "Success") {
            // Extract SOL amount from transaction
            const solAmount = data.lamport ? data.lamport / 1e9 : undefined
            return { verified: true, amount: solAmount }
        }

        return { verified: false }
    } catch (error) {
        console.error("Solscan verification failed:", error)
        return { verified: false }
    }
}

export default router
