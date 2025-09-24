import type { Pet } from "./web3"

export interface BattlePet extends Pet {
  currentHp: number
  maxHp: number
  attack: number
  defense: number
  speed: number
  statusEffects: StatusEffect[]
}

export interface StatusEffect {
  type: "poison" | "burn" | "freeze" | "boost" | "shield"
  duration: number
  value: number
}

export interface BattleMove {
  id: string
  name: string
  type: "attack" | "special" | "heal" | "buff"
  power: number
  accuracy: number
  energyCost: number
  description: string
  statusEffect?: Omit<StatusEffect, "duration">
}

export interface BattleState {
  playerPet: BattlePet
  opponentPet: BattlePet
  currentTurn: "player" | "opponent"
  turnCount: number
  battleLog: BattleLogEntry[]
  isComplete: boolean
  winner: "player" | "opponent" | null
}

export interface BattleLogEntry {
  id: string
  message: string
  type: "attack" | "heal" | "status" | "info"
  timestamp: number
}

// Convert Pet to BattlePet
export const petToBattlePet = (pet: Pet): BattlePet => {
  const baseStats = {
    hp: 50 + pet.level * 10,
    attack: 20 + pet.level * 5,
    defense: 15 + pet.level * 3,
    speed: 25 + pet.level * 2,
  }

  return {
    ...pet,
    currentHp: baseStats.hp,
    maxHp: baseStats.hp,
    attack: baseStats.attack,
    defense: baseStats.defense,
    speed: baseStats.speed,
    statusEffects: [],
  }
}

// Generate AI opponent
export const generateOpponent = (playerLevel: number): BattlePet => {
  const opponentLevel = Math.max(1, playerLevel + Math.floor(Math.random() * 3) - 1)
  const names = ["Shadowclaw", "Flamewing", "Frostbite", "Thunderstrike", "Earthshaker", "Windwhisper"]
  const randomName = names[Math.floor(Math.random() * names.length)]

  const mockPet: Pet = {
    id: 999,
    name: randomName,
    level: opponentLevel,
    energy: 100,
    owner: "AI",
  }

  return petToBattlePet(mockPet)
}

// Available battle moves
export const battleMoves: BattleMove[] = [
  {
    id: "basic_attack",
    name: "Basic Attack",
    type: "attack",
    power: 1.0,
    accuracy: 95,
    energyCost: 0,
    description: "A simple attack with no special effects",
  },
  {
    id: "power_strike",
    name: "Power Strike",
    type: "attack",
    power: 1.5,
    accuracy: 85,
    energyCost: 10,
    description: "A powerful attack that deals extra damage",
  },
  {
    id: "heal",
    name: "Heal",
    type: "heal",
    power: 0.3,
    accuracy: 100,
    energyCost: 15,
    description: "Restore HP to your pet",
  },
  {
    id: "poison_fang",
    name: "Poison Fang",
    type: "special",
    power: 0.8,
    accuracy: 90,
    energyCost: 12,
    description: "Attack that may poison the opponent",
    statusEffect: { type: "poison", value: 5 },
  },
  {
    id: "defense_boost",
    name: "Defense Boost",
    type: "buff",
    power: 0,
    accuracy: 100,
    energyCost: 8,
    description: "Increase defense for 3 turns",
    statusEffect: { type: "shield", value: 10 },
  },
]

// Calculate damage
export const calculateDamage = (attacker: BattlePet, defender: BattlePet, move: BattleMove): number => {
  if (move.type === "heal") {
    return Math.floor(attacker.maxHp * move.power)
  }

  const baseDamage = attacker.attack * move.power
  const defense = Math.max(1, defender.defense)
  const damage = Math.floor((baseDamage * 100) / (100 + defense))

  // Add some randomness (±10%)
  const randomFactor = 0.9 + Math.random() * 0.2
  return Math.max(1, Math.floor(damage * randomFactor))
}

// Determine turn order
export const determineTurnOrder = (pet1: BattlePet, pet2: BattlePet): "player" | "opponent" => {
  if (pet1.speed === pet2.speed) {
    return Math.random() < 0.5 ? "player" : "opponent"
  }
  return pet1.speed > pet2.speed ? "player" : "opponent"
}

// Apply status effects
export const applyStatusEffects = (pet: BattlePet): { pet: BattlePet; damage: number; messages: string[] } => {
  let totalDamage = 0
  const messages: string[] = []
  const updatedEffects: StatusEffect[] = []

  pet.statusEffects.forEach((effect) => {
    switch (effect.type) {
      case "poison":
        totalDamage += effect.value
        messages.push(`${pet.name} takes ${effect.value} poison damage!`)
        break
      case "burn":
        totalDamage += effect.value
        messages.push(`${pet.name} takes ${effect.value} burn damage!`)
        break
      case "freeze":
        messages.push(`${pet.name} is frozen and cannot move!`)
        break
    }

    // Reduce duration and keep effect if still active
    if (effect.duration > 1) {
      updatedEffects.push({ ...effect, duration: effect.duration - 1 })
    }
  })

  return {
    pet: {
      ...pet,
      currentHp: Math.max(0, pet.currentHp - totalDamage),
      statusEffects: updatedEffects,
    },
    damage: totalDamage,
    messages,
  }
}

// Execute battle move
export const executeBattleMove = (
  attacker: BattlePet,
  defender: BattlePet,
  move: BattleMove,
): {
  attacker: BattlePet
  defender: BattlePet
  damage: number
  hit: boolean
  messages: string[]
} => {
  const messages: string[] = []
  const hit = Math.random() * 100 < move.accuracy

  if (!hit) {
    messages.push(`${attacker.name}'s ${move.name} missed!`)
    return { attacker, defender, damage: 0, hit: false, messages }
  }

  let damage = 0
  const updatedAttacker = { ...attacker }
  const updatedDefender = { ...defender }

  if (move.type === "heal") {
    damage = calculateDamage(attacker, defender, move)
    updatedAttacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + damage)
    messages.push(`${attacker.name} healed for ${damage} HP!`)
  } else if (move.type === "buff") {
    if (move.statusEffect) {
      updatedAttacker.statusEffects.push({
        ...move.statusEffect,
        duration: 3,
      })
      messages.push(`${attacker.name} used ${move.name}!`)
    }
  } else {
    damage = calculateDamage(attacker, defender, move)
    updatedDefender.currentHp = Math.max(0, defender.currentHp - damage)
    messages.push(`${attacker.name} used ${move.name} and dealt ${damage} damage!`)

    // Apply status effect if move has one
    if (move.statusEffect && Math.random() < 0.3) {
      // 30% chance
      updatedDefender.statusEffects.push({
        ...move.statusEffect,
        duration: 3,
      })
      messages.push(`${defender.name} is affected by ${move.statusEffect.type}!`)
    }
  }

  // Reduce attacker's energy
  updatedAttacker.energy = Math.max(0, attacker.energy - move.energyCost)

  return {
    attacker: updatedAttacker,
    defender: updatedDefender,
    damage,
    hit: true,
    messages,
  }
}

// AI move selection
export const selectAIMove = (aiPet: BattlePet, playerPet: BattlePet): BattleMove => {
  const availableMoves = battleMoves.filter((move) => aiPet.energy >= move.energyCost)

  if (availableMoves.length === 0) {
    return battleMoves[0] // Basic attack as fallback
  }

  // Simple AI logic
  if (aiPet.currentHp < aiPet.maxHp * 0.3 && aiPet.energy >= 15) {
    const healMove = availableMoves.find((move) => move.type === "heal")
    if (healMove) return healMove
  }

  // Prefer powerful moves when energy is available
  if (aiPet.energy >= 12) {
    const powerfulMoves = availableMoves.filter((move) => move.power >= 1.2)
    if (powerfulMoves.length > 0) {
      return powerfulMoves[Math.floor(Math.random() * powerfulMoves.length)]
    }
  }

  // Random selection from available moves
  return availableMoves[Math.floor(Math.random() * availableMoves.length)]
}

// Check if battle is complete
export const isBattleComplete = (playerPet: BattlePet, opponentPet: BattlePet): boolean => {
  return playerPet.currentHp <= 0 || opponentPet.currentHp <= 0
}

// Determine winner
export const determineWinner = (playerPet: BattlePet, opponentPet: BattlePet): "player" | "opponent" | null => {
  if (playerPet.currentHp <= 0 && opponentPet.currentHp <= 0) {
    return null // Draw
  }
  if (playerPet.currentHp <= 0) return "opponent"
  if (opponentPet.currentHp <= 0) return "player"
  return null
}
