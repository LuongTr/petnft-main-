"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { formatAddress } from "@/lib/web3"
import { Wallet, LogOut, Copy, ExternalLink, AlertTriangle, RefreshCw } from "lucide-react"
import { useState } from "react"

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

  const handleCopyAddress = async () => {
    if (account) {
      await navigator.clipboard.writeText(account)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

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

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="ml-2 h-7 text-xs border-red-300 text-red-700 hover:bg-red-100 bg-transparent"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry
              </Button>
            )}
          </div>
        </AlertDescription>
      </Alert>
    )
  }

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

        <Button onClick={onConnect} disabled={isLoading} className="gap-2">
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Connecting...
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

  return (
    <div className="flex items-center gap-2 relative">
      <Badge variant="secondary" className="gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        Connected
      </Badge>

      <Card className="bg-muted/50">
        <CardContent className="p-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{formatAddress(account || "")}</span>
            <Button variant="ghost" size="sm" onClick={handleCopyAddress} className="h-6 w-6 p-0">
              <Copy className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(`https://etherscan.io/address/${account}`, "_blank")}
              className="h-6 w-6 p-0"
            >
              <ExternalLink className="w-3 h-3" />
            </Button>
            {onDisconnect && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDisconnect}
                className="h-6 w-6 p-0 text-red-500 hover:text-red-600"
              >
                <LogOut className="w-3 h-3" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {copied && (
        <div className="absolute top-full mt-1 px-2 py-1 bg-black text-white text-xs rounded z-10">Copied!</div>
      )}
    </div>
  )
}
