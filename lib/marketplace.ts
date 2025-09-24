import type { Pet } from "./web3"

export interface MarketplaceListing {
  id: string
  pet: Pet
  seller: string
  price: number // in ETH
  currency: "ETH"
  listedAt: number
  expiresAt?: number
  status: "active" | "sold" | "cancelled" | "expired"
  description?: string
}

export interface TradeOffer {
  id: string
  fromUser: string
  toUser: string
  offeredPet: Pet
  requestedPet: Pet
  message?: string
  status: "pending" | "accepted" | "rejected" | "cancelled"
  createdAt: number
  expiresAt: number
}

export interface MarketplaceFilters {
  minLevel?: number
  maxLevel?: number
  minPrice?: number
  maxPrice?: number
  rarity?: "common" | "uncommon" | "rare" | "epic" | "legendary"
  sortBy: "price_asc" | "price_desc" | "level_asc" | "level_desc" | "recent"
  searchTerm?: string
}

// Mock marketplace data - in a real app, this would come from blockchain/API
export const mockMarketplaceListings: MarketplaceListing[] = [
  {
    id: "1",
    pet: {
      id: 101,
      name: "Shadowclaw",
      level: 15,
      energy: 85,
      owner: "0x1234567890123456789012345678901234567890",
    },
    seller: "0x1234567890123456789012345678901234567890",
    price: 0.5,
    currency: "ETH",
    listedAt: Date.now() - 86400000, // 1 day ago
    status: "active",
    description: "Powerful epic pet with high combat stats!",
  },
  {
    id: "2",
    pet: {
      id: 102,
      name: "Flamewing",
      level: 22,
      energy: 95,
      owner: "0x2345678901234567890123456789012345678901",
    },
    seller: "0x2345678901234567890123456789012345678901",
    price: 1.2,
    currency: "ETH",
    listedAt: Date.now() - 172800000, // 2 days ago
    status: "active",
    description: "Legendary fire-type pet, perfect for battles!",
  },
  {
    id: "3",
    pet: {
      id: 103,
      name: "Frostbite",
      level: 8,
      energy: 70,
      owner: "0x3456789012345678901234567890123456789012",
    },
    seller: "0x3456789012345678901234567890123456789012",
    price: 0.005,
    currency: "ETH",
    listedAt: Date.now() - 43200000, // 12 hours ago
    status: "active",
    description: "Great starter pet with ice abilities.",
  },
]

export const mockTradeOffers: TradeOffer[] = [
  {
    id: "1",
    fromUser: "0x1111111111111111111111111111111111111111",
    toUser: "0x2222222222222222222222222222222222222222",
    offeredPet: {
      id: 201,
      name: "Thunderstrike",
      level: 12,
      energy: 80,
      owner: "0x1111111111111111111111111111111111111111",
    },
    requestedPet: {
      id: 202,
      name: "Earthshaker",
      level: 10,
      energy: 90,
      owner: "0x2222222222222222222222222222222222222222",
    },
    message: "Would love to trade! Your pet looks amazing.",
    status: "pending",
    createdAt: Date.now() - 3600000, // 1 hour ago
    expiresAt: Date.now() + 604800000, // 7 days from now
  },
]

// Utility functions
export const getRarityFromLevel = (level: number) => {
  if (level >= 20) return "legendary"
  if (level >= 15) return "epic"
  if (level >= 10) return "rare"
  if (level >= 5) return "uncommon"
  return "common"
}

export const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case "legendary":
      return "bg-yellow-500"
    case "epic":
      return "bg-purple-500"
    case "rare":
      return "bg-blue-500"
    case "uncommon":
      return "bg-green-500"
    default:
      return "bg-gray-500"
  }
}

export const filterListings = (listings: MarketplaceListing[], filters: MarketplaceFilters): MarketplaceListing[] => {
  let filtered = listings.filter((listing) => listing.status === "active")

  // Apply filters
  if (filters.minLevel) {
    filtered = filtered.filter((listing) => listing.pet.level >= filters.minLevel!)
  }
  if (filters.maxLevel) {
    filtered = filtered.filter((listing) => listing.pet.level <= filters.maxLevel!)
  }
  if (filters.minPrice) {
    filtered = filtered.filter((listing) => listing.price >= filters.minPrice!)
  }
  if (filters.maxPrice) {
    filtered = filtered.filter((listing) => listing.price <= filters.maxPrice!)
  }
  if (filters.rarity) {
    filtered = filtered.filter((listing) => getRarityFromLevel(listing.pet.level) === filters.rarity)
  }
  if (filters.searchTerm) {
    const term = filters.searchTerm.toLowerCase()
    filtered = filtered.filter(
      (listing) => listing.pet.name.toLowerCase().includes(term) || listing.description?.toLowerCase().includes(term),
    )
  }

  // Apply sorting
  filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case "price_asc":
        return a.price - b.price
      case "price_desc":
        return b.price - a.price
      case "level_asc":
        return a.pet.level - b.pet.level
      case "level_desc":
        return b.pet.level - a.pet.level
      case "recent":
        return b.listedAt - a.listedAt
      default:
        return 0
    }
  })

  return filtered
}

export const formatPrice = (price: number, currency = "ETH"): string => {
  return `${price.toFixed(3)} ${currency}`
}

export const formatTimeAgo = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`
  return "Just now"
}
