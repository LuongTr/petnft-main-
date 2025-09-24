"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { Pet } from "@/lib/web3"
import { Heart, Zap, Trophy, ShoppingCart, Plus, TrendingUp, Star, Activity } from "lucide-react"

interface DashboardProps {
  pets: Pet[]
  account: string | null
  isConnected: boolean
  onNavigate: (page: string) => void
  onMintPet: () => void
}

export function Dashboard({ pets, account, isConnected, onNavigate, onMintPet }: DashboardProps) {
  // Calculate stats
  const totalPets = pets.length
  const averageLevel = pets.length > 0 ? Math.round(pets.reduce((sum, pet) => sum + pet.level, 0) / pets.length) : 0
  const totalEnergy = pets.reduce((sum, pet) => sum + pet.energy, 0)
  const maxEnergy = pets.length * 100
  const energyPercentage = maxEnergy > 0 ? (totalEnergy / maxEnergy) * 100 : 0

  // Get highest level pet
  const strongestPet = pets.reduce(
    (strongest, pet) => (pet.level > (strongest?.level || 0) ? pet : strongest),
    null as Pet | null,
  )

  // Recent activity (mock data)
  const recentActivity = [
    { action: 'Minted new pet "Sparkle"', time: "2 hours ago", icon: Plus },
    { action: "Won battle against AI opponent", time: "5 hours ago", icon: Trophy },
    { action: 'Fed pet "Shadow"', time: "1 day ago", icon: Heart },
    { action: 'Leveled up "Flame" to Level 8', time: "2 days ago", icon: TrendingUp },
  ]

  if (!isConnected) {
    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center mx-auto">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold text-balance mb-2">Welcome to Pet NFT Game</h1>
            <p className="text-xl text-muted-foreground">
              Collect, care for, and battle with your virtual pets on the blockchain
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Heart className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Collect Pets</h3>
              <p className="text-sm text-muted-foreground">
                Mint and collect unique NFT pets with different rarities and abilities
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <Activity className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Care & Train</h3>
              <p className="text-sm text-muted-foreground">Feed, train, and level up your pets to make them stronger</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Battle System</h3>
              <p className="text-sm text-muted-foreground">
                Engage in turn-based battles with AI opponents and other players
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <ShoppingCart className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Marketplace</h3>
              <p className="text-sm text-muted-foreground">
                Buy, sell, and trade pets with other players in the marketplace
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Ready to Start Your Journey?</h2>
            <p className="text-muted-foreground mb-6">
              Connect your wallet to begin collecting and caring for your virtual pets
            </p>
            <div className="text-sm text-muted-foreground">
              <p>• Free to mint your first pet</p>
              <p>• No gas fees for pet care actions</p>
              <p>• Trade with players worldwide</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Back */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-balance">Welcome back!</h1>
          <p className="text-muted-foreground">Here's what's happening with your pets</p>
        </div>
        {pets.length === 0 && (
          <Button onClick={onMintPet} className="gap-2">
            <Plus className="w-4 h-4" />
            Mint Your First Pet
          </Button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pets</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPets}</div>
            <p className="text-xs text-muted-foreground">
              {totalPets === 0 ? "Start your collection" : "In your collection"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Level</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageLevel}</div>
            <p className="text-xs text-muted-foreground">{averageLevel === 0 ? "No pets yet" : "Across all pets"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Energy</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEnergy}</div>
            <div className="mt-2">
              <Progress value={energyPercentage} className="h-2" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalEnergy}/{maxEnergy} energy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Battles Won</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+2 from last week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strongest Pet */}
        {strongestPet && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                Your Strongest Pet
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-lg text-primary-foreground font-bold">
                      {strongestPet.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{strongestPet.name}</h3>
                  <p className="text-muted-foreground">Level {strongestPet.level}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">
                      {strongestPet.level >= 20
                        ? "Legendary"
                        : strongestPet.level >= 15
                          ? "Epic"
                          : strongestPet.level >= 10
                            ? "Rare"
                            : strongestPet.level >= 5
                              ? "Uncommon"
                              : "Common"}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{strongestPet.energy}/100 energy</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4 bg-transparent" onClick={() => onNavigate("collection")}>
                View All Pets
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                    <activity.icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <p className="text-sm text-muted-foreground">Jump into the action with these popular features</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col gap-2 bg-transparent"
              onClick={() => onNavigate("battle")}
              disabled={pets.length === 0}
            >
              <Trophy className="w-6 h-6 text-yellow-500" />
              <span className="font-medium">Start Battle</span>
              <span className="text-xs text-muted-foreground">Fight AI opponents</span>
            </Button>

            <Button
              variant="outline"
              className="h-auto p-4 flex flex-col gap-2 bg-transparent"
              onClick={() => onNavigate("marketplace")}
            >
              <ShoppingCart className="w-6 h-6 text-green-500" />
              <span className="font-medium">Browse Market</span>
              <span className="text-xs text-muted-foreground">Buy and sell pets</span>
            </Button>

            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2 bg-transparent" onClick={onMintPet}>
              <Plus className="w-6 h-6 text-blue-500" />
              <span className="font-medium">Mint New Pet</span>
              <span className="text-xs text-muted-foreground">Add to collection</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Empty State for New Users */}
      {pets.length === 0 && (
        <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-dashed">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Your collection is empty</h3>
            <p className="text-muted-foreground mb-4">Mint your first pet to start your journey in the Pet NFT Game!</p>
            <Button onClick={onMintPet} className="gap-2">
              <Plus className="w-4 h-4" />
              Mint Your First Pet
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
