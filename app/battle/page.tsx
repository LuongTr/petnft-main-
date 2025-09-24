import { BattleArena } from "@/components/battle-arena"
import { Navigation } from "@/components/navigation"

export default function BattlePage() {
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
        <BattleArena
            battleState={{
                playerPet: {
                id: 0,
                name: "PlayerPet",
                level: 1,
                energy: 100,
                owner: "0x0",
                currentHp: 0,
                maxHp: 0,
                attack: 0,
                defense: 0,
                speed: 0,
                statusEffects: [],
                },
                opponentPet: {
                id: 0,
                name: "OpponentPet",
                level: 1,
                energy: 100,
                owner: "AI",
                currentHp: 0,
                maxHp: 0,
                attack: 0,
                defense: 0,
                speed: 0,
                statusEffects: [],
                },
                currentTurn: "player",
                turnCount: 0,
                battleLog: [],
                isComplete: false,
                winner: null,
            }}
            onBattleComplete={() => {}}
            onBattleExit={() => {}}
        />
      </main>
    </div>
  )
}
