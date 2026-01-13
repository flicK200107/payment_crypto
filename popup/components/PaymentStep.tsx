import { useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { useStore } from "~/lib/store"
import { WALLET_ADDRESSES } from "~/lib/constants"
import { formatCryptoAmount } from "~/lib/api/coingecko"

export default function PaymentStep() {
    const { quote, selectedCrypto, setStep } = useStore()
    const [copied, setCopied] = useState(false)
    const [walletConnected, setWalletConnected] = useState(false)

    if (!quote) {
        setStep("quote")
        return null
    }

    const walletInfo = WALLET_ADDRESSES[selectedCrypto]
    const amount = quote.cryptoAmounts[selectedCrypto]

    const handleCopyAddress = async () => {
        try {
            await navigator.clipboard.writeText(walletInfo.address)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error("Failed to copy:", err)
        }
    }

    const handleConnectWallet = async () => {
        // For now, just show as connected
        // TODO: Implement actual wallet connection with wagmi
        if (selectedCrypto === "ETH" || selectedCrypto === "USDT") {
            try {
                // Check if MetaMask is available
                if (typeof window !== "undefined" && (window as any).ethereum) {
                    const accounts = await (window as any).ethereum.request({
                        method: "eth_requestAccounts"
                    })
                    if (accounts.length > 0) {
                        setWalletConnected(true)
                    }
                } else {
                    alert("Please install MetaMask to connect your wallet")
                }
            } catch (err) {
                console.error("Wallet connection failed:", err)
            }
        } else if (selectedCrypto === "SOL") {
            try {
                // Check if Phantom is available
                if (typeof window !== "undefined" && (window as any).solana?.isPhantom) {
                    await (window as any).solana.connect()
                    setWalletConnected(true)
                } else {
                    alert("Please install Phantom to connect your Solana wallet")
                }
            } catch (err) {
                console.error("Phantom connection failed:", err)
            }
        } else {
            // BTC doesn't have browser wallet support
            alert("Bitcoin payments require manual transfer. Please copy the address below.")
        }
    }

    return (
        <div className="space-y-5">
            {/* Amount Card */}
            <div className="card text-center">
                <p className="text-white/60 text-sm mb-2">Send exactly</p>
                <p className="text-3xl font-bold gradient-text mb-1">
                    {formatCryptoAmount(amount, selectedCrypto)} {selectedCrypto}
                </p>
                <p className="text-white/40 text-sm">
                    Network: {walletInfo.network}
                </p>
            </div>

            {/* QR Code */}
            <div className="card flex flex-col items-center py-6">
                <div className="bg-white p-4 rounded-xl mb-4">
                    <QRCodeSVG
                        value={walletInfo.address}
                        size={160}
                        level="H"
                        includeMargin={false}
                    />
                </div>

                <p className="text-white/60 text-xs mb-3">Scan with your wallet</p>

                {/* Address */}
                <div
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:border-white/20 transition-colors"
                    onClick={handleCopyAddress}
                >
                    <p className="text-white/80 font-mono text-xs break-all text-center">
                        {walletInfo.address}
                    </p>
                </div>

                <button
                    onClick={handleCopyAddress}
                    className="mt-3 text-crypto-primary text-sm hover:underline flex items-center gap-2"
                >
                    {copied ? (
                        <>
                            <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-green-400">Copied!</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Copy Address
                        </>
                    )}
                </button>
            </div>

            {/* Connect Wallet Button */}
            {(selectedCrypto === "ETH" || selectedCrypto === "USDT" || selectedCrypto === "SOL") && (
                <button
                    onClick={handleConnectWallet}
                    className={`btn-secondary w-full flex items-center justify-center gap-3 ${walletConnected ? "border-green-500/50 text-green-400" : ""
                        }`}
                >
                    {walletConnected ? (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Wallet Connected
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                            Connect {selectedCrypto === "SOL" ? "Phantom" : "MetaMask"}
                        </>
                    )}
                </button>
            )}

            {/* Instructions */}
            <div className="card">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-crypto-primary/20 flex items-center justify-center text-xs text-crypto-primary">
                        ℹ
                    </span>
                    Payment Instructions
                </h4>
                <ol className="space-y-2 text-white/70 text-sm">
                    <li className="flex gap-2">
                        <span className="text-crypto-primary">1.</span>
                        Send exactly <strong className="text-white">{formatCryptoAmount(amount, selectedCrypto)} {selectedCrypto}</strong> to the address above
                    </li>
                    <li className="flex gap-2">
                        <span className="text-crypto-primary">2.</span>
                        Wait for network confirmation (usually 1-5 minutes)
                    </li>
                    <li className="flex gap-2">
                        <span className="text-crypto-primary">3.</span>
                        Click "I've Sent Payment" and enter your transaction hash
                    </li>
                </ol>
            </div>

            {/* Continue */}
            <button
                onClick={() => setStep("details")}
                className="btn-primary w-full py-4"
            >
                I've Sent Payment
                <svg
                    className="w-5 h-5 inline-block ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                </svg>
            </button>

            {/* Back link */}
            <button
                onClick={() => setStep("quote")}
                className="w-full text-center text-white/50 text-sm hover:text-white/70 transition-colors"
            >
                ← Change cryptocurrency
            </button>
        </div>
    )
}
