"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  type MarketplaceListing,
  type MarketplaceFilters,
  mockMarketplaceListings,
  mockTradeOffers,
  filterListings,
  formatPrice,
  formatTimeAgo,
  getRarityFromLevel,
  getRarityColor,
} from "@/lib/marketplace"
import type { Pet } from "@/lib/web3"
import { Search, Filter, ShoppingCart, ArrowUpDown, Tag, Users, Plus } from "lucide-react"

interface MarketplaceProps {
  userPets: Pet[]
  userAddress: string | null
  onPurchasePet: (listing: MarketplaceListing) => void
  onListPet: (pet: Pet, price: number) => void
  onCreateTradeOffer: (offeredPet: Pet, requestedPet: Pet) => void
  isLoading: boolean
}

export function Marketplace({
  userPets,
  userAddress,
  onPurchasePet,
  onListPet,
  onCreateTradeOffer,
  isLoading,
}: MarketplaceProps) {
  const [activeTab, setActiveTab] = useState("browse")
  const [filters, setFilters] = useState<MarketplaceFilters>({
    sortBy: "recent",
  })
  const [searchTerm, setSearchTerm] = useState("")

  // Filter listings
  const filteredListings = useMemo(() => {
    return filterListings(mockMarketplaceListings, { ...filters, searchTerm })
  }, [filters, searchTerm])

  // User's trade offers
  const userTradeOffers = useMemo(() => {
    return mockTradeOffers.filter((offer) => offer.fromUser === userAddress || offer.toUser === userAddress)
  }, [userAddress])

  const renderPetCard = (pet: Pet, price?: number, seller?: string, listedAt?: number) => {
    const rarity = getRarityFromLevel(pet.level)
    const rarityColor = getRarityColor(rarity)

    const baseStats = {
      hp: 50 + pet.level * 10,
      attack: 20 + pet.level * 5,
      defense: 15 + pet.level * 3,
      speed: 25 + pet.level * 2,
    }

    return (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-balance">{pet.name}</CardTitle>
            <Badge className={`${rarityColor} text-white`}>{rarity.charAt(0).toUpperCase() + rarity.slice(1)}</Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Level {pet.level}</span>
            <span>•</span>
            <span>ID #{pet.id}</span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Pet Avatar */}
          <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <span className="text-2xl text-primary-foreground font-bold">{pet.name.charAt(0).toUpperCase()}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>HP: {baseStats.hp}</div>
            <div>ATK: {baseStats.attack}</div>
            <div>DEF: {baseStats.defense}</div>
            <div>SPD: {baseStats.speed}</div>
          </div>

          {/* Price and Actions */}
          {price !== undefined && (
            <div className="space-y-3 pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-primary">{formatPrice(price)}</span>
                {listedAt && <span className="text-xs text-muted-foreground">{formatTimeAgo(listedAt)}</span>}
              </div>

              {seller && seller !== userAddress && (
                <Button
                  className="w-full gap-2"
                  onClick={() =>
                    onPurchasePet({
                      id: pet.id.toString(),
                      pet,
                      seller,
                      price,
                      currency: "ETH",
                      listedAt: listedAt || Date.now(),
                      status: "active",
                    })
                  }
                  disabled={isLoading}
                >
                  <ShoppingCart className="w-4 h-4" />
                  Buy Now
                </Button>
              )}

              {seller === userAddress && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    Edit Price
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    Cancel
                  </Button>
                </div>
              )}
            </div>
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
          <h2 className="text-3xl font-bold text-balance">Pet Marketplace</h2>
          <p className="text-muted-foreground">Buy, sell, and trade pets with other players</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="browse" className="gap-2">
            <Search className="w-4 h-4" />
            Browse
          </TabsTrigger>
          <TabsTrigger value="my-listings" className="gap-2">
            <Tag className="w-4 h-4" />
            My Listings
          </TabsTrigger>
          <TabsTrigger value="trades" className="gap-2">
            <ArrowUpDown className="w-4 h-4" />
            Trades
          </TabsTrigger>
          <TabsTrigger value="sell" className="gap-2">
            <Plus className="w-4 h-4" />
            Sell Pet
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {/* Filters */}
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
                  placeholder="Search pets by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Sort by</label>
                  <Select
                    value={filters.sortBy}
                    onValueChange={(value: any) => setFilters((prev) => ({ ...prev, sortBy: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Recently Listed</SelectItem>
                      <SelectItem value="price_asc">Price: Low to High</SelectItem>
                      <SelectItem value="price_desc">Price: High to Low</SelectItem>
                      <SelectItem value="level_asc">Level: Low to High</SelectItem>
                      <SelectItem value="level_desc">Level: High to Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Min Level</label>
                  <Input
                    type="number"
                    placeholder="Any"
                    value={filters.minLevel || ""}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        minLevel: e.target.value ? Number.parseInt(e.target.value) : undefined,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Max Level</label>
                  <Input
                    type="number"
                    placeholder="Any"
                    value={filters.maxLevel || ""}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        maxLevel: e.target.value ? Number.parseInt(e.target.value) : undefined,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Rarity</label>
                  <Select
                    value={filters.rarity || "all"}
                    onValueChange={(value) =>
                      setFilters((prev) => ({
                        ...prev,
                        rarity: value === "all" ? undefined : (value as any),
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Rarities</SelectItem>
                      <SelectItem value="common">Common</SelectItem>
                      <SelectItem value="uncommon">Uncommon</SelectItem>
                      <SelectItem value="rare">Rare</SelectItem>
                      <SelectItem value="epic">Epic</SelectItem>
                      <SelectItem value="legendary">Legendary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Listings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredListings.map((listing) => (
              <div key={listing.id}>{renderPetCard(listing.pet, listing.price, listing.seller, listing.listedAt)}</div>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">No pets found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="my-listings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Active Listings</CardTitle>
              <p className="text-sm text-muted-foreground">Manage your pets currently for sale</p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Tag className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No active listings</h3>
                <p className="text-muted-foreground mb-4">You haven't listed any pets for sale yet.</p>
                <Button onClick={() => setActiveTab("sell")}>List Your First Pet</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trades" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Trade Offers
              </CardTitle>
              <p className="text-sm text-muted-foreground">Manage your trade offers and requests</p>
            </CardHeader>
            <CardContent>
              {userTradeOffers.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <ArrowUpDown className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No trade offers</h3>
                  <p className="text-muted-foreground">You don't have any pending trade offers.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userTradeOffers.map((offer) => (
                    <Card key={offer.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-4">
                          <Badge variant={offer.status === "pending" ? "default" : "secondary"}>
                            {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{formatTimeAgo(offer.createdAt)}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">Offering:</h4>
                            <div className="text-sm">
                              <p className="font-medium">{offer.offeredPet.name}</p>
                              <p className="text-muted-foreground">Level {offer.offeredPet.level}</p>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Requesting:</h4>
                            <div className="text-sm">
                              <p className="font-medium">{offer.requestedPet.name}</p>
                              <p className="text-muted-foreground">Level {offer.requestedPet.level}</p>
                            </div>
                          </div>
                        </div>

                        {offer.message && (
                          <div className="mt-4 p-3 bg-muted rounded-lg">
                            <p className="text-sm">{offer.message}</p>
                          </div>
                        )}

                        {offer.status === "pending" && (
                          <div className="flex gap-2 mt-4">
                            <Button size="sm" className="flex-1">
                              Accept
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                              Reject
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sell" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                List Pet for Sale
              </CardTitle>
              <p className="text-sm text-muted-foreground">Choose a pet from your collection to sell</p>
            </CardHeader>
            <CardContent>
              {userPets.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Tag className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No pets to sell</h3>
                  <p className="text-muted-foreground">You need to own pets before you can list them for sale.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {userPets.map((pet) => (
                    <Card key={pet.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="pt-4">
                        <div className="text-center space-y-3">
                          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                              <span className="text-lg text-primary-foreground font-bold">
                                {pet.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h3 className="font-semibold">{pet.name}</h3>
                            <p className="text-sm text-muted-foreground">Level {pet.level}</p>
                          </div>
                          <Button
                            size="sm"
                            className="w-full"
                            onClick={() => {
                              // This would open a pricing dialog
                              console.log("List pet for sale:", pet)
                            }}
                          >
                            List for Sale
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
