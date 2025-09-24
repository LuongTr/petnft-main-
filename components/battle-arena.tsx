"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  type BattleState,
  type BattlePet,
  type BattleMove,
  battleMoves,
  executeBattleMove,
  selectAIMove,
  applyStatusEffects,
  isBattleComplete,
  determineWinner,
} from "@/lib/battle"
import { Heart, Zap, Shield, Swords, Clock, Trophy, AlertTriangle } from "lucide-react"

interface BattleArenaProps {
  battleState: BattleState
  onBattleComplete: (winner: "player" | "opponent" | null) => void
  onBattleExit: () => void
}

export function BattleArena({ battleState: initialBattleState, onBattleComplete, onBattleExit }: BattleArenaProps) {
  const [battleState, setBattleState] = useState<BattleState>(initialBattleState)
  const [selectedMove, setSelectedMove] = useState<BattleMove | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showMoveSelection, setShowMoveSelection] = useState(true)

  // Auto-scroll battle log
  useEffect(() => {
    const logElement = document.getElementById("battle-log")
    if (logElement) {
      logElement.scrollTop = logElement.scrollHeight
    }
  }, [battleState.battleLog])

  // Check for battle completion
  useEffect(() => {
    if (battleState.isComplete && battleState.winner !== null) {
      setTimeout(() => {
        onBattleComplete(battleState.winner)
      }, 2000)
    }
  }, [battleState.isComplete, battleState.winner, onBattleComplete])

  const addToBattleLog = (message: string, type: "attack" | "heal" | "status" | "info" = "info") => {
    const newEntry = {
      id: Date.now().toString(),
      message,
      type,
      timestamp: Date.now(),
    }

    setBattleState((prev) => ({
      ...prev,
      battleLog: [...prev.battleLog, newEntry],
    }))
  }

  const executePlayerMove = async (move: BattleMove) => {
    if (isProcessing || battleState.currentTurn !== "player" || battleState.isComplete) return

    setIsProcessing(true)
    setShowMoveSelection(false)

    // Execute player move
    const playerResult = executeBattleMove(battleState.playerPet, battleState.opponentPet, move)

    let updatedState = {
      ...battleState,
      playerPet: playerResult.attacker,
      opponentPet: playerResult.defender,
      turnCount: battleState.turnCount + 1,
    }

    // Add messages to battle log
    playerResult.messages.forEach((message) => addToBattleLog(message, "attack"))

    // Check if battle is complete after player move
    if (isBattleComplete(updatedState.playerPet, updatedState.opponentPet)) {
      const winner = determineWinner(updatedState.playerPet, updatedState.opponentPet)
      updatedState = {
        ...updatedState,
        isComplete: true,
        winner,
      }

      if (winner === "player") {
        addToBattleLog(`${updatedState.playerPet.name} wins the battle!`, "info")
      } else if (winner === "opponent") {
        addToBattleLog(`${updatedState.opponentPet.name} wins the battle!`, "info")
      } else {
        addToBattleLog("The battle ends in a draw!", "info")
      }

      setBattleState(updatedState)
      setIsProcessing(false)
      return
    }

    // Switch to opponent turn
    updatedState.currentTurn = "opponent"
    setBattleState(updatedState)

    // Delay for opponent move
    setTimeout(() => {
      executeOpponentMove(updatedState)
    }, 1500)
  }

  const executeOpponentMove = async (currentState: BattleState) => {
    // Apply status effects to opponent
    const opponentStatusResult = applyStatusEffects(currentState.opponentPet)
    opponentStatusResult.messages.forEach((message) => addToBattleLog(message, "status"))

    const updatedOpponent = opponentStatusResult.pet

    // Check if opponent is frozen or dead
    const isFrozen = updatedOpponent.statusEffects.some((effect) => effect.type === "freeze")
    if (isFrozen || updatedOpponent.currentHp <= 0) {
      if (isFrozen) addToBattleLog(`${updatedOpponent.name} is frozen and skips their turn!`, "status")

      setBattleState((prev) => ({
        ...prev,
        opponentPet: updatedOpponent,
        currentTurn: "player",
      }))
      setIsProcessing(false)
      setShowMoveSelection(true)
      return
    }

    // Select and execute AI move
    const aiMove = selectAIMove(updatedOpponent, currentState.playerPet)
    const opponentResult = executeBattleMove(updatedOpponent, currentState.playerPet, aiMove)

    let finalState = {
      ...currentState,
      playerPet: opponentResult.defender,
      opponentPet: opponentResult.attacker,
      turnCount: currentState.turnCount + 1,
    }

    // Add messages to battle log
    opponentResult.messages.forEach((message) => addToBattleLog(message, "attack"))

    // Check if battle is complete after opponent move
    if (isBattleComplete(finalState.playerPet, finalState.opponentPet)) {
      const winner = determineWinner(finalState.playerPet, finalState.opponentPet)
      finalState = {
        ...finalState,
        isComplete: true,
        winner,
      }

      if (winner === "player") {
        addToBattleLog(`${finalState.playerPet.name} wins the battle!`, "info")
      } else if (winner === "opponent") {
        addToBattleLog(`${finalState.opponentPet.name} wins the battle!`, "info")
      } else {
        addToBattleLog("The battle ends in a draw!", "info")
      }
    } else {
      // Switch back to player turn
      finalState.currentTurn = "player"
    }

    setBattleState(finalState)
    setIsProcessing(false)
    setShowMoveSelection(true)
  }

  const getAvailableMoves = () => {
    return battleMoves.filter((move) => battleState.playerPet.energy >= move.energyCost)
  }

  const renderPetCard = (pet: BattlePet, isPlayer: boolean) => {
    const hpPercentage = (pet.currentHp / pet.maxHp) * 100
    const energyPercentage = (pet.energy / 100) * 100

    return (
      <Card className={`${isPlayer ? "border-blue-200" : "border-red-200"}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{pet.name}</CardTitle>
            <Badge variant={isPlayer ? "default" : "destructive"}>Level {pet.level}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Pet Avatar */}
          <div
            className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
              isPlayer ? "bg-blue-100 dark:bg-blue-900" : "bg-red-100 dark:bg-red-900"
            }`}
          >
            <span className="text-2xl font-bold">{pet.name.charAt(0).toUpperCase()}</span>
          </div>

          {/* HP Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1">
                <Heart className="w-4 h-4 text-red-500" />
                HP
              </span>
              <span>
                {pet.currentHp}/{pet.maxHp}
              </span>
            </div>
            <Progress value={hpPercentage} className="h-3" />
          </div>

          {/* Energy Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4 text-yellow-500" />
                Energy
              </span>
              <span>{pet.energy}/100</span>
            </div>
            <Progress value={energyPercentage} className="h-2" />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1">
              <Swords className="w-3 h-3 text-orange-500" />
              <span>{pet.attack}</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-blue-500" />
              <span>{pet.defense}</span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-green-500" />
              <span>{pet.speed}</span>
            </div>
          </div>

          {/* Status Effects */}
          {pet.statusEffects.length > 0 && (
            <div className="space-y-1">
              <span className="text-xs font-medium">Status Effects:</span>
              <div className="flex flex-wrap gap-1">
                {pet.statusEffects.map((effect, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {effect.type} ({effect.duration})
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Battle Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Battle Arena</h1>
          <Badge variant="outline" className="gap-1">
            <Clock className="w-3 h-3" />
            Turn {battleState.turnCount}
          </Badge>
        </div>
        <Button variant="outline" onClick={onBattleExit}>
          Exit Battle
        </Button>
      </div>

      {/* Battle Field */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Player Pet */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-blue-600">Your Pet</h3>
          {renderPetCard(battleState.playerPet, true)}
        </div>

        {/* Opponent Pet */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-red-600">Opponent</h3>
          {renderPetCard(battleState.opponentPet, false)}
        </div>
      </div>

      {/* Battle Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Battle Log</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea id="battle-log" className="h-32 w-full">
            <div className="space-y-1">
              {battleState.battleLog.map((entry) => (
                <div key={entry.id} className="text-sm">
                  <span
                    className={`${
                      entry.type === "attack"
                        ? "text-red-600"
                        : entry.type === "heal"
                          ? "text-green-600"
                          : entry.type === "status"
                            ? "text-yellow-600"
                            : "text-muted-foreground"
                    }`}
                  >
                    {entry.message}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Move Selection */}
      {showMoveSelection && battleState.currentTurn === "player" && !battleState.isComplete && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Swords className="w-5 h-5" />
              Choose Your Move
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {getAvailableMoves().map((move) => (
                <Button
                  key={move.id}
                  variant={selectedMove?.id === move.id ? "default" : "outline"}
                  className="h-auto p-4 flex flex-col items-start gap-2"
                  onClick={() => setSelectedMove(move)}
                  disabled={isProcessing}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-semibold">{move.name}</span>
                    {move.energyCost > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {move.energyCost} energy
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-left text-muted-foreground">{move.description}</p>
                  <div className="flex items-center gap-2 text-xs">
                    <span>Power: {move.power}</span>
                    <span>•</span>
                    <span>Accuracy: {move.accuracy}%</span>
                  </div>
                </Button>
              ))}
            </div>

            {selectedMove && (
              <div className="mt-4 pt-4 border-t">
                <Button
                  onClick={() => executePlayerMove(selectedMove)}
                  disabled={isProcessing}
                  className="w-full gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Swords className="w-4 h-4" />
                      Use {selectedMove.name}
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Battle Complete */}
      {battleState.isComplete && (
        <Card className="border-2 border-primary">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                {battleState.winner === "player" ? (
                  <Trophy className="w-16 h-16 text-yellow-500" />
                ) : battleState.winner === "opponent" ? (
                  <AlertTriangle className="w-16 h-16 text-red-500" />
                ) : (
                  <Clock className="w-16 h-16 text-gray-500" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {battleState.winner === "player"
                    ? "Victory!"
                    : battleState.winner === "opponent"
                      ? "Defeat!"
                      : "Draw!"}
                </h2>
                <p className="text-muted-foreground">
                  {battleState.winner === "player"
                    ? "Congratulations! Your pet won the battle!"
                    : battleState.winner === "opponent"
                      ? "Better luck next time!"
                      : "Both pets fought valiantly!"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Turn Indicator */}
      {!battleState.isComplete && (
        <div className="text-center">
          <Badge variant={battleState.currentTurn === "player" ? "default" : "destructive"} className="text-sm">
            {battleState.currentTurn === "player" ? "Your Turn" : "Opponent's Turn"}
            {isProcessing && " - Processing..."}
          </Badge>
        </div>
      )}
    </div>
  )
}
