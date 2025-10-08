"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatAddress } from "@/lib/web3"
import { Wallet, LogOut, Copy, ExternalLink, AlertTriangle, RefreshCw } from "lucide-react"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

interface WalletConnectProps {
  account: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  isMetaMaskAvailable: boolean
  isMetaMaskLocked: boolean
  onConnect: () => void
  onRetry?: () => void
  onDisconnect?: () => void
}

export function WalletConnect({
  account,
  isConnected,
  isLoading,
  error,
  isMetaMaskAvailable,
  isMetaMaskLocked,
  onConnect,
  onRetry,
  onDisconnect,
}: WalletConnectProps) {
  const [copied, setCopied] = useState(false)
  const [accountsList, setAccountsList] = useState<string[]>([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { toast } = useToast()

  // fetch accounts initially and on changes
  useEffect(() => {
    if (typeof window === "undefined") return
    const eth = (window as any).ethereum
    if (!eth) return

    const updateAccounts = async () => {
      try {
        const accs: string[] = await eth.request({ method: "eth_accounts" })
        setAccountsList(Array.isArray(accs) ? accs : [])
      } catch (e) {
        // don't spam UI; log for debug
        console.debug("wallet-connect: failed fetch accounts", e)
      }
    }

    updateAccounts()
    const handler = (accs: string[]) => {
      setAccountsList(Array.isArray(accs) ? accs : [])
      // if no accounts -> close dropdown
      if (!accs || accs.length === 0) setDropdownOpen(false)
    }
    eth.on && eth.on("accountsChanged", handler)
    return () => {
      eth.removeListener && eth.removeListener("accountsChanged", handler)
    }
  }, [])

  // show error via toast (instead of showing it inline near address)
  useEffect(() => {
    if (error) {
      try {
        toast({
          title: "Wallet error",
          description: error,
        })
      } catch (e) {
        console.warn("useToast failed:", e)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error])

  const handleCopyAddress = async () => {
    if (account) {
      try {
        await navigator.clipboard.writeText(account)
        setCopied(true)
        toast({ title: "Copied", description: "Address copied to clipboard" })
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        toast({ title: "Copy failed", description: String(err) })
      }
    }
  }

  const handleOpenEtherscan = () => {
    if (account) {
      // using etherscan mainnet by default; if you want dynamic chain, enhance later
      window.open(`https://etherscan.io/address/${account}`, "_blank")
    }
  }

  const handleConnectClick = async () => {
    if (typeof window === "undefined") return
    if (!isMetaMaskAvailable) {
      toast({ title: "MetaMask not found", description: "Please install MetaMask" })
      return
    }
    try {
      if (onConnect) {
        await onConnect()
      } else {
        await (window as any).ethereum.request({ method: "eth_requestAccounts" })
      }
      toast({ title: "Wallet connected", description: "Select account in MetaMask if needed" })
    } catch (e: any) {
      // show error via toast
      toast({ title: "Connection failed", description: e?.message || String(e) })
    }
  }

  // When user clicks a specific account in dropdown -> reopen the MetaMask account picker
  const handleSelectAccount = async (addr: string) => {
    try {
      // We cannot force MetaMask to switch to a specific account programmatically.
      // Trigger eth_requestAccounts to prompt the wallet for selection.
      if (onConnect) await onConnect()
      else await (window as any).ethereum.request({ method: "eth_requestAccounts" })

      toast({ title: "Switch account", description: "Choose account in MetaMask popup" })
      setDropdownOpen(false)
    } catch (e: any) {
      toast({ title: "Failed", description: e?.message || String(e) })
    }
  }

  // --- Render ---

  if (!isMetaMaskAvailable) {
    return (
      <Alert className="border-orange-200 bg-orange-50">
        <AlertTriangle className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          MetaMask not detected. Please{" "}
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium hover:text-orange-900"
          >
            install MetaMask
          </a>{" "}
          to use this app.
        </AlertDescription>
      </Alert>
    )
  }

  // keep the "locked" notice inline (helpful UX) — other runtime errors are toasts
  if (!isConnected) {
    return (
      <div className="space-y-2">
        {isMetaMaskLocked && (
          <Alert className="border-blue-200 bg-blue-50">
            <AlertTriangle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 text-sm">
              Please unlock MetaMask to connect your wallet.
            </AlertDescription>
          </Alert>
        )}

        <Button onClick={handleConnectClick} disabled={isLoading} className="gap-2">
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Connecting.
            </>
          ) : (
            <>
              <Wallet className="w-4 h-4" />
              Connect Wallet
            </>
          )}
        </Button>
      </div>
    )
  }

  // Connected UI: show badge + card with address + tools + dropdown of accounts
  return (
    <div className="flex items-center h-12"> 
  {/* Badge Connected */}
  <Badge
    variant="secondary"
    className="flex items-center gap-2 h-full px-4 rounded-md text-sm"
  >
    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
    Connected
  </Badge>

      <Card className="ml-2 h-full flex items-center border border-gray-300 rounded-md shadow-sm">
        <CardContent className="flex items-center gap-2 px-4 py-0 h-full">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">{formatAddress(account || "")}</span>

            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={handleCopyAddress} className="h-6 w-6 p-0">
                <Copy className="w-4 h-4" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleOpenEtherscan}
                className="h-6 w-6 p-0"
              >
                <ExternalLink className="w-4 h-4" />
              </Button>

              {onDisconnect && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDisconnect}
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-600"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              )}

              {/* dropdown toggle */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDropdownOpen((s) => !s)}
                  className="h-6 w-6 p-0"
                >
                  <RefreshCw className="w-3 h-3" />
                </Button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border rounded shadow-lg z-10">
                    <div className="py-1">
                      {accountsList.length === 0 && (
                        <div className="px-4 py-2 text-sm text-gray-500">No accounts</div>
                      )}
                      {accountsList.map((addr) => (
                        <button
                          key={addr}
                          onClick={() => handleSelectAccount(addr)}
                          className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                            addr === account ? "font-semibold bg-gray-50" : ""
                          }`}
                        >
                          {addr.slice(0, 6)}...{addr.slice(-4)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {copied && (
        <div className="absolute top-full mt-1 px-2 py-1 bg-black text-white text-xs rounded z-10">
          Copied!
        </div>
      )}
    </div>
  )
}
