import cssText from "data-text:~/style.css"
import type { PlasmoCSConfig, PlasmoGetStyle } from "plasmo"
import { useState, useEffect } from "react"
import { getCurrentSiteConfig, isCartOrCheckoutPage, scrapeCartTotal, getStoreName } from "~/lib/scrapers"
import { EXTENSION_NAME } from "~/lib/constants"

// Plasmo content script configuration
export const config: PlasmoCSConfig = {
    matches: [
        "https://*.amazon.de/*",
        "https://*.amazon.com/*",
        "https://*.zalando.de/*",
        "https://*.zalando.com/*",
        "https://*.otto.de/*",
        "https://*.mediamarkt.de/*",
        "https://*.saturn.de/*",
        "https://*.ebay.de/*",
        "https://*.ebay.com/*"
    ]
}

// Inject Tailwind styles
export const getStyle: PlasmoGetStyle = () => {
    const style = document.createElement("style")
    style.textContent = cssText
    return style
}

// Configure shadow DOM mount point
export const getShadowHostId = () => "crypto-checkout-button"

const CryptoCheckoutButton = () => {
    const [isVisible, setIsVisible] = useState(false)
    const [cartTotal, setCartTotal] = useState<number | null>(null)
    const [isHovered, setIsHovered] = useState(false)
    const [storeName, setStoreName] = useState("")

    useEffect(() => {
        const siteConfig = getCurrentSiteConfig()

        if (!siteConfig) {
            console.log("[CryptoCheckout] Site not supported")
            return
        }

        // Check if we're on a cart/checkout page
        const isCartPage = isCartOrCheckoutPage(siteConfig)

        if (isCartPage) {
            setIsVisible(true)
            setStoreName(getStoreName())

            // Initial price scrape
            const price = scrapeCartTotal(siteConfig)
            setCartTotal(price)

            // Set up observer to detect price changes
            const observer = new MutationObserver(() => {
                const newPrice = scrapeCartTotal(siteConfig)
                if (newPrice !== cartTotal) {
                    setCartTotal(newPrice)
                }
            })

            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            })

            return () => observer.disconnect()
        }
    }, [])

    const [showTooltip, setShowTooltip] = useState(false)

    const handleClick = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        console.log("[CryptoCheckout] Button clicked!", { cartTotal, storeName })

        // Store cart data for popup to retrieve
        try {
            await chrome.storage.local.set({
                pendingCartData: {
                    cartTotal,
                    storeName,
                    storeUrl: window.location.href,
                    timestamp: Date.now()
                }
            })
            console.log("[CryptoCheckout] Cart data saved to storage")

            // Open popup directly in a new window
            const popupUrl = chrome.runtime.getURL("popup.html")
            const popupWindow = window.open(
                popupUrl,
                "CryptoCheckoutPopup",
                "width=420,height=700,popup=true,left=100,top=100"
            )

            if (!popupWindow) {
                // Popup blocked - show tooltip instead
                setShowTooltip(true)
                setTimeout(() => setShowTooltip(false), 4000)
            }

        } catch (error) {
            console.error("[CryptoCheckout] Failed:", error)
            // Fallback: open popup anyway
            window.open(chrome.runtime.getURL("popup.html"), "CryptoCheckoutPopup", "width=420,height=700,popup=true")
        }
    }

    if (!isVisible) return null

    return (
        <div
            style={{
                position: "fixed",
                bottom: "24px",
                right: "24px",
                zIndex: 2147483647,
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                pointerEvents: "auto"
            }}
        >
            {/* Tooltip */}
            {showTooltip && (
                <div
                    style={{
                        position: "absolute",
                        bottom: "100%",
                        right: "0",
                        marginBottom: "12px",
                        padding: "12px 16px",
                        background: "#1a1a2e",
                        border: "1px solid rgba(99, 102, 241, 0.5)",
                        borderRadius: "12px",
                        boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
                        whiteSpace: "nowrap",
                        animation: "fadeIn 0.3s ease"
                    }}
                >
                    <p style={{ color: "white", fontSize: "14px", margin: 0, fontWeight: 500 }}>
                        ✅ Ready! Now click the extension icon
                    </p>
                    <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", margin: "4px 0 0 0" }}>
                        Look for ₿ in your browser toolbar
                    </p>
                    <div
                        style={{
                            position: "absolute",
                            bottom: "-6px",
                            right: "30px",
                            width: "12px",
                            height: "12px",
                            background: "#1a1a2e",
                            border: "1px solid rgba(99, 102, 241, 0.5)",
                            borderTop: "none",
                            borderLeft: "none",
                            transform: "rotate(45deg)"
                        }}
                    />
                </div>
            )}

            <button
                onClick={handleClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                type="button"
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px 24px",
                    background: isHovered
                        ? "linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #10b981 100%)"
                        : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #10b981 100%)",
                    border: "none",
                    borderRadius: "16px",
                    cursor: "pointer",
                    pointerEvents: "auto",
                    boxShadow: isHovered
                        ? "0 20px 40px rgba(99, 102, 241, 0.4), 0 0 60px rgba(16, 185, 129, 0.2)"
                        : "0 8px 32px rgba(99, 102, 241, 0.3), 0 0 40px rgba(16, 185, 129, 0.1)",
                    transform: isHovered ? "translateY(-2px) scale(1.02)" : "translateY(0) scale(1)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                }}
            >
                {/* Crypto Icon */}
                <span style={{ fontSize: "24px" }}>₿</span>

                {/* Text */}
                <div style={{ textAlign: "left" }}>
                    <div
                        style={{
                            color: "white",
                            fontSize: "14px",
                            fontWeight: 600,
                            letterSpacing: "0.02em"
                        }}
                    >
                        Pay with Crypto
                    </div>
                    {cartTotal !== null && (
                        <div
                            style={{
                                color: "rgba(255, 255, 255, 0.85)",
                                fontSize: "12px",
                                fontWeight: 500,
                                marginTop: "2px"
                            }}
                        >
                            €{cartTotal.toFixed(2)} + fee
                        </div>
                    )}
                </div>

                {/* Arrow */}
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                        transform: isHovered ? "translateX(4px)" : "translateX(0)",
                        transition: "transform 0.3s ease"
                    }}
                >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
            </button>
        </div>
    )
}

export default CryptoCheckoutButton
