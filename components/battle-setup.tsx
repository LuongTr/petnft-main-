"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Pet } from "@/lib/web3"
import { type BattleState, petToBattlePet, generateOpponent, determineTurnOrder } from "@/lib/battle"
import { Swords, Heart, Zap, Shield, Users, Bot, Trophy } from "lucide-react"

interface BattleSetupProps {
  pets: Pet[]
  onStartBattle: (battleState: BattleState) => void
  onBack: () => void
}

type BattleType = "ai" | "ranked" | "friendly"

export function BattleSetup({ pets, onStartBattle, onBack }: BattleSetupProps) {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null)
  const [battleType, setBattleType] = useState<BattleType>("ai")
  const [isStarting, setIsStarting] = useState(false)

  // Filter pets that have enough energy to battle
  const availablePets = pets.filter((pet) => pet.energy >= 30)

  const handleStartBattle = async () => {
    if (!selectedPet) return

    setIsStarting(true)

    try {
      const playerBattlePet = petToBattlePet(selectedPet)
      const opponentBattlePet = generateOpponent(selectedPet.level)

      const firstTurn = determineTurnOrder(playerBattlePet, opponentBattlePet)

      const battleState: BattleState = {
        playerPet: playerBattlePet,
        opponentPet: opponentBattlePet,
        currentTurn: firstTurn,
        turnCount: 1,
        battleLog: [
          {
            id: "1",
            message: `Battle begins! ${playerBattlePet.name} vs ${opponentBattlePet.name}`,
            type: "info",
            timestamp: Date.now(),
          },
          {
            id: "2",
            message: `${firstTurn === "player" ? playerBattlePet.name : opponentBattlePet.name} goes first!`,
            type: "info",
            timestamp: Date.now(),
          },
        ],
        isComplete: false,
        winner: null,
      }

      onStartBattle(battleState)
    } catch (error) {
      console.error("Failed to start battle:", error)
    } finally {
      setIsStarting(false)
    }
  }

  const renderPetCard = (pet: Pet, isSelected: boolean) => {
    const baseStats = {
      hp: 50 + pet.level * 10,
      attack: 20 + pet.level * 5,
      defense: 15 + pet.level * 3,
      speed: 25 + pet.level * 2,
    }

    const getRarity = (level: number) => {
      if (level >= 20) return { name: "Legendary", color: "bg-yellow-500" }
      if (level >= 15) return { name: "Epic", color: "bg-purple-500" }
      if (level >= 10) return { name: "Rare", color: "bg-blue-500" }
      if (level >= 5) return { name: "Uncommon", color: "bg-green-500" }
      return { name: "Common", color: "bg-gray-500" }
    }

    const rarity = getRarity(pet.level)

    return (
      <Card
        key={pet.id}
        className={`cursor-pointer transition-all hover:shadow-md ${
          isSelected ? "border-primary border-2" : ""
        } ${pet.energy < 30 ? "opacity-50" : ""}`}
        onClick={() => pet.energy >= 30 && setSelectedPet(pet)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{pet.name}</CardTitle>
            <Badge className={`${rarity.color} text-white`}>{rarity.name}</Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Level {pet.level}</span>
            <span>•</span>
            <span>Energy: {pet.energy}/100</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Pet Avatar */}
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-lg text-primary-foreground font-bold">{pet.name.charAt(0).toUpperCase()}</span>
            </div>
          </div>

          {/* Battle Stats */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-red-500" />
              <span>{baseStats.hp}</span>
            </div>
            <div className="flex items-center gap-1">
              <Swords className="w-3 h-3 text-orange-500" />
              <span>{baseStats.attack}</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-blue-500" />
              <span>{baseStats.defense}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-green-500" />
              <span>{baseStats.speed}</span>
            </div>
          </div>

          {pet.energy < 30 && (
            <div className="text-xs text-red-600 text-center">Not enough energy to battle (need 30+)</div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-balance">Battle Setup</h1>
          <p className="text-muted-foreground">Choose your pet and battle type</p>
        </div>
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
      </div>

      {/* Battle Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Battle Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card
              className={`cursor-pointer transition-all hover:shadow-md ${
                battleType === "ai" ? "border-primary border-2" : ""
              }`}
              onClick={() => setBattleType("ai")}
            >
              <CardContent className="pt-4 text-center">
                <Bot className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <h3 className="font-semibold">AI Battle</h3>
                <p className="text-sm text-muted-foreground">Fight against AI opponents</p>
                <Badge variant="secondary" className="mt-2">
                  Recommended
                </Badge>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all hover:shadow-md opacity-50 ${
                battleType === "ranked" ? "border-primary border-2" : ""
              }`}
            >
              <CardContent className="pt-4 text-center">
                <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <h3 className="font-semibold">Ranked Battle</h3>
                <p className="text-sm text-muted-foreground">Compete for rankings</p>
                <Badge variant="outline" className="mt-2">
                  Coming Soon
                </Badge>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all hover:shadow-md opacity-50 ${
                battleType === "friendly" ? "border-primary border-2" : ""
              }`}
            >
              <CardContent className="pt-4 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <h3 className="font-semibold">Friendly Battle</h3>
                <p className="text-sm text-muted-foreground">Battle with friends</p>
                <Badge variant="outline" className="mt-2">
                  Coming Soon
                </Badge>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Pet Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Swords className="w-5 h-5" />
            Choose Your Fighter
          </CardTitle>
          <p className="text-sm text-muted-foreground">Select a pet with at least 30 energy to battle</p>
        </CardHeader>
        <CardContent>
          {availablePets.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No pets available for battle</h3>
              <p className="text-muted-foreground">
                Your pets need at least 30 energy to participate in battles. Feed them or wait for energy to regenerate.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availablePets.map((pet) => renderPetCard(pet, selectedPet?.id === pet.id))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Battle Preview */}
      {selectedPet && (
        <Card>
          <CardHeader>
            <CardTitle>Battle Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <h3 className="font-semibold text-blue-600 mb-2">Your Pet</h3>
                <div className="space-y-2">
                  <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold">{selectedPet.name.charAt(0)}</span>
                  </div>
                  <p className="font-medium">{selectedPet.name}</p>
                  <p className="text-sm text-muted-foreground">Level {selectedPet.level}</p>
                </div>
              </div>

              <div className="text-center">
                <h3 className="font-semibold text-red-600 mb-2">Opponent</h3>
                <div className="space-y-2">
                  <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                    <span className="text-xl font-bold">?</span>
                  </div>
                  <p className="font-medium">Random AI</p>
                  <p className="text-sm text-muted-foreground">Level ~{selectedPet.level}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Battle Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleStartBattle}
          disabled={!selectedPet || isStarting || availablePets.length === 0}
          size="lg"
          className="gap-2"
        >
          {isStarting ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Starting Battle...
            </>
          ) : (
            <>
              <Swords className="w-5 h-5" />
              Start Battle
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
