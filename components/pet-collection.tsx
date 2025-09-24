"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PetCard } from "./pet-card"
import type { Pet } from "@/lib/web3"
import { Search, Filter, Plus, Grid3X3, List } from "lucide-react"

interface PetCollectionProps {
  pets: Pet[]
  onFeedPet: (petId: number) => void
  onLevelUpPet: (petId: number) => void
  onSelectPet: (pet: Pet) => void
  onMintPet: () => void
  isLoading: boolean
}

type SortOption = "level" | "name" | "energy" | "id"
type FilterOption = "all" | "common" | "uncommon" | "rare" | "epic" | "legendary"
type ViewMode = "grid" | "list"

export function PetCollection({
  pets,
  onFeedPet,
  onLevelUpPet,
  onSelectPet,
  onMintPet,
  isLoading,
}: PetCollectionProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("level")
  const [filterBy, setFilterBy] = useState<FilterOption>("all")
  const [viewMode, setViewMode] = useState<ViewMode>("grid")

  // Filter and sort pets
  const filteredAndSortedPets = useMemo(() => {
    let filtered = pets.filter(
      (pet) => pet.name.toLowerCase().includes(searchTerm.toLowerCase()) || pet.id.toString().includes(searchTerm),
    )

    // Apply rarity filter
    if (filterBy !== "all") {
      filtered = filtered.filter((pet) => {
        const level = pet.level
        switch (filterBy) {
          case "legendary":
            return level >= 20
          case "epic":
            return level >= 15 && level < 20
          case "rare":
            return level >= 10 && level < 15
          case "uncommon":
            return level >= 5 && level < 10
          case "common":
            return level < 5
          default:
            return true
        }
      })
    }

    // Sort pets
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "level":
          return b.level - a.level
        case "name":
          return a.name.localeCompare(b.name)
        case "energy":
          return b.energy - a.energy
        case "id":
          return a.id - b.id
        default:
          return 0
      }
    })

    return filtered
  }, [pets, searchTerm, sortBy, filterBy])

  const getRarityCount = (rarity: FilterOption) => {
    if (rarity === "all") return pets.length
    return pets.filter((pet) => {
      const level = pet.level
      switch (rarity) {
        case "legendary":
          return level >= 20
        case "epic":
          return level >= 15 && level < 20
        case "rare":
          return level >= 10 && level < 15
        case "uncommon":
          return level >= 5 && level < 10
        case "common":
          return level < 5
        default:
          return false
      }
    }).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-balance">My Pet Collection</h2>
          <p className="text-muted-foreground">
            {pets.length} pet{pets.length !== 1 ? "s" : ""} in your collection
          </p>
        </div>
        <Button onClick={onMintPet} disabled={isLoading} className="gap-2">
          <Plus className="w-4 h-4" />
          Mint New Pet
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Sort by</label>
              <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="level">Level (High to Low)</SelectItem>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                  <SelectItem value="energy">Energy (High to Low)</SelectItem>
                  <SelectItem value="id">ID (Low to High)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Filter by Rarity</label>
              <Select value={filterBy} onValueChange={(value: FilterOption) => setFilterBy(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ({getRarityCount("all")})</SelectItem>
                  <SelectItem value="legendary">Legendary ({getRarityCount("legendary")})</SelectItem>
                  <SelectItem value="epic">Epic ({getRarityCount("epic")})</SelectItem>
                  <SelectItem value="rare">Rare ({getRarityCount("rare")})</SelectItem>
                  <SelectItem value="uncommon">Uncommon ({getRarityCount("uncommon")})</SelectItem>
                  <SelectItem value="common">Common ({getRarityCount("common")})</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Filter Badges */}
          <div className="flex flex-wrap gap-2">
            {(["all", "legendary", "epic", "rare", "uncommon", "common"] as FilterOption[]).map((rarity) => (
              <Badge
                key={rarity}
                variant={filterBy === rarity ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setFilterBy(rarity)}
              >
                {rarity.charAt(0).toUpperCase() + rarity.slice(1)} ({getRarityCount(rarity)})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pet Grid/List */}
      {filteredAndSortedPets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">No pets found</h3>
                <p className="text-muted-foreground">
                  {pets.length === 0
                    ? "You don't have any pets yet. Mint your first pet to get started!"
                    : "Try adjusting your search or filter criteria."}
                </p>
              </div>
              {pets.length === 0 && (
                <Button onClick={onMintPet} disabled={isLoading}>
                  Mint Your First Pet
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div
          className={
            viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"
          }
        >
          {filteredAndSortedPets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              onFeed={onFeedPet}
              onLevelUp={onLevelUpPet}
              onSelect={onSelectPet}
              isLoading={isLoading}
            />
          ))}
        </div>
      )}
    </div>
  )
}
