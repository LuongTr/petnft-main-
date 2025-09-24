"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { type MarketplaceListing, formatPrice, getRarityFromLevel, getRarityColor } from "@/lib/marketplace"
import { formatAddress } from "@/lib/web3"
import { ShoppingCart, AlertTriangle, Heart, Swords, Shield, Zap } from "lucide-react"

interface PurchaseDialogProps {
  listing: MarketplaceListing | null
  isOpen: boolean
  onClose: () => void
  onConfirmPurchase: (listing: MarketplaceListing) => Promise<void>
  isLoading: boolean
}

export function PurchaseDialog({ listing, isOpen, onClose, onConfirmPurchase, isLoading }: PurchaseDialogProps) {
  const [isConfirming, setIsConfirming] = useState(false)

  if (!listing) return null

  const rarity = getRarityFromLevel(listing.pet.level)
  const rarityColor = getRarityColor(rarity)

  const baseStats = {
    hp: 50 + listing.pet.level * 10,
    attack: 20 + listing.pet.level * 5,
    defense: 15 + listing.pet.level * 3,
    speed: 25 + listing.pet.level * 2,
  }

  const handlePurchase = async () => {
    setIsConfirming(true)
    try {
      await onConfirmPurchase(listing)
      onClose()
    } catch (error) {
      console.error("Purchase failed:", error)
    } finally {
      setIsConfirming(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Purchase Pet
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Pet Details */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-xl text-primary-foreground font-bold">
                      {listing.pet.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <h3 className="font-semibold text-lg">{listing.pet.name}</h3>
                    <Badge className={`${rarityColor} text-white`}>
                      {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Level {listing.pet.level} • ID #{listing.pet.id}
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 w-full text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span>HP: {baseStats.hp}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Swords className="w-4 h-4 text-orange-500" />
                    <span>ATK: {baseStats.attack}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span>DEF: {baseStats.defense}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-green-500" />
                    <span>SPD: {baseStats.speed}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Purchase Details */}
          <Card className="bg-muted/50">
            <CardContent className="pt-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Seller:</span>
                  <span className="font-medium">{formatAddress(listing.seller)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Price:</span>
                  <span className="font-bold text-lg text-primary">{formatPrice(listing.price)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gas Fee (est.):</span>
                  <span className="font-medium">~0.005 ETH</span>
                </div>
                <hr />
                <div className="flex justify-between font-bold">
                  <span>Total:</span>
                  <span className="text-primary">{formatPrice(listing.price + 0.005)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          {listing.description && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">{listing.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Warning */}
          <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-yellow-800 dark:text-yellow-200">Important Notice</p>
              <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                This transaction cannot be reversed. Make sure you want to purchase this pet before confirming.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isConfirming || isLoading}
              className="flex-1 bg-transparent"
            >
              Cancel
            </Button>
            <Button onClick={handlePurchase} disabled={isConfirming || isLoading} className="flex-1 gap-2">
              {isConfirming ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Purchasing...
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  Buy for {formatPrice(listing.price)}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
