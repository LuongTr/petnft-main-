import { PetCollection } from "@/components/pet-collection"
import { Navigation } from "@/components/navigation"

export default function CollectionPage() {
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
        <PetCollection 
            pets={[]} 
            onFeedPet={() => {}}
            onLevelUpPet={() => {}}
            onSelectPet={() => {}}
            onMintPet={() => {}}
            isLoading={true}
        />
      </main>
    </div>
  )
}
