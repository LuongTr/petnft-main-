import { Marketplace } from "@/components/marketplace"
import { Navigation } from "@/components/navigation"

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-background">
        <Navigation
            account={null}
            isConnected={false}
            isLoading={false}
            error={null}
            isMetaMaskAvailable={true}
            isMetaMaskLocked={false}
            onConnect={() => console.log("Connect wallet")}
            onRetry={() => console.log("Retry connect")}
            currentPage="collection"
            onPageChange={(page) => console.log("Go to page:", page)}
        />

      <main className="container mx-auto px-4 py-8">
        <Marketplace
            userPets={[]}
            userAddress={null}
            onPurchasePet={(listing) => console.log("Purchase:", listing)}
            onListPet={(pet, price) => console.log("List:", pet, price)}
            onCreateTradeOffer={(offered, requested) =>
                console.log("Trade offer:", offered, requested)
            }
            isLoading={false}
        />
      </main>
    </div>
  )
}
