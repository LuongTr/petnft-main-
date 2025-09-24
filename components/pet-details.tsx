"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Pet } from "@/lib/web3"
import { Heart, Zap, Shield, Swords, Star, TrendingUp, Activity, Clock, ArrowLeft } from "lucide-react"

interface PetDetailsProps {
  pet: Pet
  onFeedPet: (petId: number) => void
  onLevelUpPet: (petId: number) => void
  onBack: () => void
  isLoading: boolean
}

export function PetDetails({ pet, onFeedPet, onLevelUpPet, onBack, isLoading }: PetDetailsProps) {
  const [activeTab, setActiveTab] = useState("overview")

  // Calculate pet stats based on level
  const baseStats = {
    hp: 50 + pet.level * 10,
    attack: 20 + pet.level * 5,
    defense: 15 + pet.level * 3,
    speed: 25 + pet.level * 2,
  }

  const maxEnergy = 100
  const energyPercentage = (pet.energy / maxEnergy) * 100
  const expToNextLevel = pet.level * 100
  const currentExp = pet.level * 80 // Simulated current experience

  // Determine rarity based on level
  const getRarity = (level: number) => {
    if (level >= 20) return { name: "Legendary", color: "bg-yellow-500", textColor: "text-yellow-600" }
    if (level >= 15) return { name: "Epic", color: "bg-purple-500", textColor: "text-purple-600" }
    if (level >= 10) return { name: "Rare", color: "bg-blue-500", textColor: "text-blue-600" }
    if (level >= 5) return { name: "Uncommon", color: "bg-green-500", textColor: "text-green-600" }
    return { name: "Common", color: "bg-gray-500", textColor: "text-gray-600" }
  }

  const rarity = getRarity(pet.level)

  // Calculate evolution requirements
  const evolutionRequirements = {
    level: Math.ceil(pet.level / 5) * 5 + 5,
    energy: 80,
  }

  const canEvolve = pet.level >= evolutionRequirements.level && pet.energy >= evolutionRequirements.energy
  const canLevelUp = pet.energy >= 50
  const canFeed = pet.energy < maxEnergy

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack} className="gap-2 bg-transparent">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-balance">{pet.name}</h1>
            <Badge className={`${rarity.color} text-white`}>{rarity.name}</Badge>
          </div>
          <p className="text-muted-foreground">
            Pet ID: #{pet.id} • Level {pet.level}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pet Avatar and Quick Actions */}
        <div className="space-y-6">
          {/* Pet Avatar */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-32 h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                  <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-3xl text-primary-foreground font-bold">
                      {pet.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-semibold">{pet.name}</h3>
                  <p className={`text-sm font-medium ${rarity.textColor}`}>{rarity.name} Pet</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Pet Care
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => onFeedPet(pet.id)}
                disabled={isLoading || !canFeed}
                className="w-full gap-2"
                variant={canFeed ? "default" : "secondary"}
              >
                <Heart className="w-4 h-4" />
                Feed Pet {!canFeed && "(Energy Full)"}
              </Button>
              <Button
                onClick={() => onLevelUpPet(pet.id)}
                disabled={isLoading || !canLevelUp}
                className="w-full gap-2"
                variant={canLevelUp ? "default" : "secondary"}
              >
                <TrendingUp className="w-4 h-4" />
                Level Up {!canLevelUp && "(Need 50 Energy)"}
              </Button>
              <Button disabled={!canEvolve} className="w-full gap-2" variant={canEvolve ? "default" : "secondary"}>
                <Star className="w-4 h-4" />
                Evolve {!canEvolve && "(Requirements Not Met)"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="stats">Stats</TabsTrigger>
              <TabsTrigger value="evolution">Evolution</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Energy Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Energy Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Current Energy</span>
                      <span className="font-semibold">
                        {pet.energy}/{maxEnergy}
                      </span>
                    </div>
                    <Progress value={energyPercentage} className="h-3" />
                    <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="block">Energy Regen:</span>
                        <span className="font-medium text-foreground">+5 per hour</span>
                      </div>
                      <div>
                        <span className="block">Time to Full:</span>
                        <span className="font-medium text-foreground">{Math.ceil((maxEnergy - pet.energy) / 5)}h</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Experience Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    Experience Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Level {pet.level}</span>
                      <span className="font-semibold">
                        {currentExp}/{expToNextLevel} EXP
                      </span>
                    </div>
                    <Progress value={(currentExp / expToNextLevel) * 100} className="h-3" />
                    <p className="text-sm text-muted-foreground">
                      {expToNextLevel - currentExp} EXP needed for next level
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Pet Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Pet Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Mood</span>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium">Happy</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Health</span>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-medium">Excellent</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Last Fed</span>
                      <span className="font-medium">2 hours ago</span>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Last Trained</span>
                      <span className="font-medium">1 day ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stats" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Combat Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-red-500" />
                        <span>Health Points</span>
                      </div>
                      <span className="font-bold text-lg">{baseStats.hp}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Swords className="w-5 h-5 text-orange-500" />
                        <span>Attack Power</span>
                      </div>
                      <span className="font-bold text-lg">{baseStats.attack}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-blue-500" />
                        <span>Defense</span>
                      </div>
                      <span className="font-bold text-lg">{baseStats.defense}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-green-500" />
                        <span>Speed</span>
                      </div>
                      <span className="font-bold text-lg">{baseStats.speed}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Stat Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>HP per level:</span>
                      <span className="font-medium">+10</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Attack per level:</span>
                      <span className="font-medium">+5</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Defense per level:</span>
                      <span className="font-medium">+3</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Speed per level:</span>
                      <span className="font-medium">+2</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="evolution" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Evolution Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Required Level:</span>
                      <div className="flex items-center gap-2">
                        <span className={pet.level >= evolutionRequirements.level ? "text-green-600" : "text-red-600"}>
                          {pet.level}/{evolutionRequirements.level}
                        </span>
                        {pet.level >= evolutionRequirements.level ? (
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        ) : (
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Required Energy:</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={pet.energy >= evolutionRequirements.energy ? "text-green-600" : "text-red-600"}
                        >
                          {pet.energy}/{evolutionRequirements.energy}
                        </span>
                        {pet.energy >= evolutionRequirements.energy ? (
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        ) : (
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>

                  {canEvolve && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                      <p className="text-green-800 dark:text-green-200 font-medium">🎉 Your pet is ready to evolve!</p>
                      <p className="text-green-600 dark:text-green-400 text-sm mt-1">
                        Evolution will increase all stats and unlock new abilities.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Evolution Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Next Form:</span>
                      <span className="font-medium">{pet.name} II</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Stat Bonus:</span>
                      <span className="font-medium">+20% to all stats</span>
                    </div>
                    <div className="flex justify-between">
                      <span>New Abilities:</span>
                      <span className="font-medium">Special Attack</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Activity History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { action: "Fed", time: "2 hours ago", icon: Heart },
                      { action: "Leveled up to Level " + pet.level, time: "1 day ago", icon: TrendingUp },
                      { action: "Fed", time: "1 day ago", icon: Heart },
                      { action: "Trained", time: "2 days ago", icon: Activity },
                      { action: "Minted", time: "3 days ago", icon: Star },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <activity.icon className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1">
                          <span className="font-medium">{activity.action}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
