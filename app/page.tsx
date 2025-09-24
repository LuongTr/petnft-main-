"use client"

import { useState } from "react"
import { useWeb3 } from "@/hooks/use-web3"
import { Navigation } from "@/components/navigation"
import { Dashboard } from "@/components/dashboard"
import { PetCollection } from "@/components/pet-collection"
import { PetDetails } from "@/components/pet-details"
import { BattleSetup } from "@/components/battle-setup"
import { BattleArena } from "@/components/battle-arena"
import { Marketplace } from "@/components/marketplace"
import { MintPetDialog } from "@/components/mint-pet-dialog"
import { PurchaseDialog } from "@/components/purchase-dialog"
import type { Pet } from "@/lib/web3"
import type { BattleState } from "@/lib/battle"
import type { MarketplaceListing } from "@/lib/marketplace"
import { useToast } from "@/hooks/use-toast"

export default function Home() {
  const {
    account,
    isConnected,
    isLoading,
    error,
    isMetaMaskAvailable,
    isMetaMaskLocked,
    pets,
    connect,
    retry,
    createPet,
    feedPet,
    levelUpPet,
  } = useWeb3()

  const { toast } = useToast()

  // Navigation state
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [battleState, setBattleState] = useState<BattleState | null>(null)

  // Dialog states
  const [showMintDialog, setShowMintDialog] = useState(false)
  const [purchaseDialogListing, setPurchaseDialogListing] = useState<MarketplaceListing | null>(null)

  // Handle pet actions
  const handleFeedPet = async (petId: number) => {
    try {
      await feedPet(petId)
      toast({
        title: "Pet Fed Successfully",
        description: "Your pet's energy has been restored!",
      })
    } catch (error) {
      toast({
        title: "Failed to Feed Pet",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  const handleLevelUpPet = async (petId: number) => {
    try {
      await levelUpPet(petId)
      toast({
        title: "Pet Leveled Up!",
        description: "Your pet has gained a level and increased stats!",
      })
    } catch (error) {
      toast({
        title: "Failed to Level Up Pet",
        description: "Make sure your pet has enough energy.",
        variant: "destructive",
      })
    }
  }

  const handleMintPet = async (name: string) => {
    try {
      await createPet(name)
      toast({
        title: "Pet Minted Successfully!",
        description: `Welcome ${name} to your collection!`,
      })
    } catch (error) {
      toast({
        title: "Failed to Mint Pet",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  const handlePurchasePet = async (listing: MarketplaceListing) => {
    try {
      // This would integrate with actual marketplace contract
      console.log("Purchasing pet:", listing)
      toast({
        title: "Purchase Successful!",
        description: `${listing.pet.name} has been added to your collection!`,
      })
      setPurchaseDialogListing(null)
    } catch (error) {
      toast({
        title: "Purchase Failed",
        description: "Please try again later.",
        variant: "destructive",
      })
    }
  }

  const handleStartBattle = (newBattleState: BattleState) => {
    setBattleState(newBattleState)
    setCurrentPage("battle-active")
  }

  const handleBattleComplete = (winner: "player" | "opponent" | null) => {
    toast({
      title: winner === "player" ? "Victory!" : winner === "opponent" ? "Defeat!" : "Draw!",
      description:
        winner === "player"
          ? "Congratulations on your win!"
          : winner === "opponent"
            ? "Better luck next time!"
            : "Both pets fought valiantly!",
    })

    // Return to battle setup after a delay
    setTimeout(() => {
      setBattleState(null)
      setCurrentPage("battle")
    }, 3000)
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return (
          <Dashboard
            pets={pets}
            account={account}
            isConnected={isConnected}
            onNavigate={setCurrentPage}
            onMintPet={() => setShowMintDialog(true)}
          />
        )

      case "collection":
        if (selectedPet) {
          return (
            <PetDetails
              pet={selectedPet}
              onFeedPet={handleFeedPet}
              onLevelUpPet={handleLevelUpPet}
              onBack={() => setSelectedPet(null)}
              isLoading={isLoading}
            />
          )
        }
        return (
          <PetCollection
            pets={pets}
            onFeedPet={handleFeedPet}
            onLevelUpPet={handleLevelUpPet}
            onSelectPet={setSelectedPet}
            onMintPet={() => setShowMintDialog(true)}
            isLoading={isLoading}
          />
        )

      case "battle":
        return <BattleSetup pets={pets} onStartBattle={handleStartBattle} onBack={() => setCurrentPage("dashboard")} />

      case "battle-active":
        if (battleState) {
          return (
            <BattleArena
              battleState={battleState}
              onBattleComplete={handleBattleComplete}
              onBattleExit={() => {
                setBattleState(null)
                setCurrentPage("battle")
              }}
            />
          )
        }
        return null

      case "marketplace":
        return (
          <Marketplace
            userPets={pets}
            userAddress={account}
            onPurchasePet={setPurchaseDialogListing}
            onListPet={(pet, price) => {
              console.log("List pet for sale:", pet, price)
              toast({
                title: "Pet Listed",
                description: `${pet.name} has been listed for sale!`,
              })
            }}
            onCreateTradeOffer={(offered, requested) => {
              console.log("Create trade offer:", offered, requested)
              toast({
                title: "Trade Offer Created",
                description: "Your trade offer has been sent!",
              })
            }}
            isLoading={isLoading}
          />
        )

      default:
        return (
          <Dashboard
            pets={pets}
            account={account}
            isConnected={isConnected}
            onNavigate={setCurrentPage}
            onMintPet={() => setShowMintDialog(true)}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        account={account}
        isConnected={isConnected}
        isLoading={isLoading}
        error={error}
        isMetaMaskAvailable={isMetaMaskAvailable}
        isMetaMaskLocked={isMetaMaskLocked}
        onConnect={connect}
        onRetry={retry}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      <main className="container mx-auto px-4 py-8">{renderCurrentPage()}</main>

      {/* Dialogs */}
      <MintPetDialog onMintPet={handleMintPet} isLoading={isLoading} trigger={null} />

      <PurchaseDialog
        listing={purchaseDialogListing}
        isOpen={!!purchaseDialogListing}
        onClose={() => setPurchaseDialogListing(null)}
        onConfirmPurchase={handlePurchasePet}
        isLoading={isLoading}
      />

      {/* Mint Pet Dialog */}
      {showMintDialog && (
        <MintPetDialog
          onMintPet={async (name) => {
            await handleMintPet(name)
            setShowMintDialog(false)
          }}
          isLoading={isLoading}
          trigger={null}
        />
      )}
    </div>
  )
}
