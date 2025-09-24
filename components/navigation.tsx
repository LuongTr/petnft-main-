"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { WalletConnect } from "./wallet-connect"
import { Home, Heart, Swords, ShoppingCart, Plus, Menu, Gamepad2 } from "lucide-react"

interface NavigationProps {
  account: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  isMetaMaskAvailable: boolean
  isMetaMaskLocked: boolean
  onConnect: () => void
  onRetry?: () => void
  currentPage: string
  onPageChange: (page: string) => void
}

export function Navigation({
  account,
  isConnected,
  isLoading,
  error,
  isMetaMaskAvailable,
  isMetaMaskLocked,
  onConnect,
  onRetry,
  currentPage,
  onPageChange,
}: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Home,
      description: "Overview and stats",
    },
    {
      id: "collection",
      label: "My Pets",
      icon: Heart,
      description: "View and manage your pets",
    },
    {
      id: "battle",
      label: "Battle",
      icon: Swords,
      description: "Fight other pets",
    },
    {
      id: "marketplace",
      label: "Marketplace",
      icon: ShoppingCart,
      description: "Buy and sell pets",
    },
    {
      id: "mint",
      label: "Mint Pet",
      icon: Plus,
      description: "Create new pets",
    },
  ]

  const handleNavigation = (pageId: string) => {
    onPageChange(pageId)
    setMobileMenuOpen(false)
  }

  const NavItems = ({ mobile = false }) => (
    <div className={`${mobile ? "flex flex-col space-y-2" : "hidden md:flex items-center space-x-1"}`}>
      {navigationItems.map((item) => (
        <Button
          key={item.id}
          variant={currentPage === item.id ? "default" : "ghost"}
          onClick={() => handleNavigation(item.id)}
          className={`${mobile ? "justify-start" : ""} gap-2`}
          disabled={!isConnected && item.id !== "dashboard"}
        >
          <item.icon className="w-4 h-4" />
          {item.label}
        </Button>
      ))}
    </div>
  )

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Pet NFT Game</h1>
            </div>
          </div>

          {/* Desktop Navigation */}
          <NavItems />

          {/* Wallet Connect */}
          <div className="flex items-center gap-4">
            <WalletConnect
              account={account}
              isConnected={isConnected}
              isLoading={isLoading}
              error={error}
              isMetaMaskAvailable={isMetaMaskAvailable}
              isMetaMaskLocked={isMetaMaskLocked}
              onConnect={onConnect}
              onRetry={onRetry}
            />

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 mt-6">
                  <div>
                    <h2 className="text-lg font-semibold mb-4">Navigation</h2>
                    <NavItems mobile />
                  </div>

                  {!isConnected && (
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground mb-3">Connect your wallet to access all features</p>
                      <WalletConnect
                        account={account}
                        isConnected={isConnected}
                        isLoading={isLoading}
                        error={error}
                        isMetaMaskAvailable={isMetaMaskAvailable}
                        isMetaMaskLocked={isMetaMaskLocked}
                        onConnect={onConnect}
                        onRetry={onRetry}
                      />
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
