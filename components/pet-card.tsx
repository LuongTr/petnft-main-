"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Pet } from "@/lib/web3"
import { Heart, Zap, Shield, Swords } from "lucide-react"

interface PetCardProps {
  pet: Pet
  onFeed?: (petId: number) => void
  onLevelUp?: (petId: number) => void
  onSelect?: (pet: Pet) => void
  isLoading?: boolean
  showActions?: boolean
}

export function PetCard({ pet, onFeed, onLevelUp, onSelect, isLoading = false, showActions = true }: PetCardProps) {
  // Calculate pet stats based on level
  const baseStats = {
    hp: 50 + pet.level * 10,
    attack: 20 + pet.level * 5,
    defense: 15 + pet.level * 3,
    speed: 25 + pet.level * 2,
  }

  const maxEnergy = 100
  const energyPercentage = (pet.energy / maxEnergy) * 100

  // Determine rarity based on level
  const getRarity = (level: number) => {
    if (level >= 20) return { name: "Legendary", color: "bg-yellow-500" }
    if (level >= 15) return { name: "Epic", color: "bg-purple-500" }
    if (level >= 10) return { name: "Rare", color: "bg-blue-500" }
    if (level >= 5) return { name: "Uncommon", color: "bg-green-500" }
    return { name: "Common", color: "bg-gray-500" }
  }

  const rarity = getRarity(pet.level)

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer group" onClick={() => onSelect?.(pet)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold text-balance">{pet.name}</CardTitle>
          <Badge className={`${rarity.color} text-white`}>{rarity.name}</Badge>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>ID: #{pet.id}</span>
          <span>•</span>
          <span>Level {pet.level}</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Pet Avatar Placeholder */}
        <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
            <span className="text-2xl text-primary-foreground font-bold">{pet.name.charAt(0).toUpperCase()}</span>
          </div>
        </div>

        {/* Energy Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              Energy
            </span>
            <span>
              {pet.energy}/{maxEnergy}
            </span>
          </div>
          <Progress value={energyPercentage} className="h-2" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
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

        {/* Action Buttons */}
        {showActions && (
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onFeed?.(pet.id)
              }}
              disabled={isLoading || pet.energy >= maxEnergy}
              className="flex-1"
            >
              Feed
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onLevelUp?.(pet.id)
              }}
              disabled={isLoading || pet.energy < 50}
              className="flex-1"
            >
              Level Up
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
