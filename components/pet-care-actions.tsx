"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Pet } from "@/lib/web3"
import { Heart, Zap, Dumbbell, Bath, Clock, TrendingUp, AlertCircle } from "lucide-react"

interface PetCareActionsProps {
  pet: Pet
  onFeedPet: (petId: number) => void
  onLevelUpPet: (petId: number) => void
  isLoading: boolean
}

export function PetCareActions({ pet, onFeedPet, onLevelUpPet, isLoading }: PetCareActionsProps) {
  const [selectedAction, setSelectedAction] = useState<string | null>(null)

  const maxEnergy = 100
  const energyPercentage = (pet.energy / maxEnergy) * 100

  const actions = [
    {
      id: "feed",
      name: "Feed Pet",
      description: "Restore energy and boost happiness",
      icon: Heart,
      color: "text-red-500",
      bgColor: "bg-red-50 dark:bg-red-950",
      borderColor: "border-red-200 dark:border-red-800",
      energyCost: 0,
      energyGain: 20,
      disabled: pet.energy >= maxEnergy,
      disabledReason: "Pet is already full of energy",
      onClick: () => onFeedPet(pet.id),
    },
    {
      id: "train",
      name: "Train Pet",
      description: "Spend energy to gain experience",
      icon: Dumbbell,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950",
      borderColor: "border-blue-200 dark:border-blue-800",
      energyCost: 30,
      expGain: 50,
      disabled: pet.energy < 30,
      disabledReason: "Need at least 30 energy to train",
      onClick: () => {
        // Training logic would go here
        console.log("Training pet...")
      },
    },
    {
      id: "levelup",
      name: "Level Up",
      description: "Use experience to increase level",
      icon: TrendingUp,
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950",
      borderColor: "border-green-200 dark:border-green-800",
      energyCost: 50,
      levelGain: 1,
      disabled: pet.energy < 50,
      disabledReason: "Need at least 50 energy to level up",
      onClick: () => onLevelUpPet(pet.id),
    },
    {
      id: "bathe",
      name: "Bathe Pet",
      description: "Restore health and improve mood",
      icon: Bath,
      color: "text-cyan-500",
      bgColor: "bg-cyan-50 dark:bg-cyan-950",
      borderColor: "border-cyan-200 dark:border-cyan-800",
      energyCost: 10,
      healthGain: 25,
      disabled: pet.energy < 10,
      disabledReason: "Need at least 10 energy to bathe",
      onClick: () => {
        // Bathing logic would go here
        console.log("Bathing pet...")
      },
    },
    {
      id: "rest",
      name: "Rest Pet",
      description: "Slowly regenerate energy over time",
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950",
      borderColor: "border-purple-200 dark:border-purple-800",
      energyCost: 0,
      regenRate: 5,
      disabled: false,
      disabledReason: "",
      onClick: () => {
        // Rest logic would go here
        console.log("Pet is resting...")
      },
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          Pet Care Actions
        </CardTitle>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              Energy
            </span>
            <span className="font-medium">
              {pet.energy}/{maxEnergy}
            </span>
          </div>
          <Progress value={energyPercentage} className="h-2" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((action) => (
            <Card
              key={action.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedAction === action.id ? `${action.borderColor} border-2` : ""
              } ${action.disabled ? "opacity-60" : ""}`}
              onClick={() => !action.disabled && setSelectedAction(action.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${action.bgColor}`}>
                    <action.icon className={`w-5 h-5 ${action.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">{action.name}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{action.description}</p>

                    {/* Action Details */}
                    <div className="mt-2 space-y-1">
                      {action.energyCost > 0 && (
                        <div className="flex items-center gap-1 text-xs">
                          <Zap className="w-3 h-3 text-yellow-500" />
                          <span>Cost: {action.energyCost} energy</span>
                        </div>
                      )}
                      {action.energyGain && (
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <span>+{action.energyGain} energy</span>
                        </div>
                      )}
                      {action.expGain && (
                        <div className="flex items-center gap-1 text-xs text-blue-600">
                          <span>+{action.expGain} EXP</span>
                        </div>
                      )}
                      {action.levelGain && (
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <span>+{action.levelGain} level</span>
                        </div>
                      )}
                      {action.healthGain && (
                        <div className="flex items-center gap-1 text-xs text-red-600">
                          <span>+{action.healthGain} health</span>
                        </div>
                      )}
                      {action.regenRate && (
                        <div className="flex items-center gap-1 text-xs text-purple-600">
                          <span>+{action.regenRate} energy/hour</span>
                        </div>
                      )}
                    </div>

                    {/* Disabled Reason */}
                    {action.disabled && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-red-600">
                        <AlertCircle className="w-3 h-3" />
                        <span>{action.disabledReason}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Button */}
        {selectedAction && (
          <div className="pt-4 border-t">
            <Button
              onClick={() => {
                const action = actions.find((a) => a.id === selectedAction)
                if (action && !action.disabled) {
                  action.onClick()
                  setSelectedAction(null)
                }
              }}
              disabled={isLoading || actions.find((a) => a.id === selectedAction)?.disabled}
              className="w-full gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {(() => {
                    const action = actions.find((a) => a.id === selectedAction)
                    return action ? <action.icon className="w-4 h-4" /> : null
                  })()}
                  Perform {actions.find((a) => a.id === selectedAction)?.name}
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
