"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Sparkles } from "lucide-react"

interface MintPetDialogProps {
  onMintPet: (name: string) => Promise<void>
  isLoading: boolean
  trigger?: React.ReactNode
}

export function MintPetDialog({ onMintPet, isLoading, trigger }: MintPetDialogProps) {
  const [open, setOpen] = useState(false)
  const [petName, setPetName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!petName.trim()) return

    setIsSubmitting(true)
    try {
      await onMintPet(petName.trim())
      setPetName("")
      setOpen(false)
    } catch (error) {
      console.error("Failed to mint pet:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const generateRandomName = () => {
    const prefixes = ["Fluffy", "Shadow", "Spark", "Luna", "Storm", "Blaze", "Frost", "Echo"]
    const suffixes = ["paw", "tail", "wing", "heart", "star", "flame", "bolt", "moon"]
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)]
    const randomSuffix = suffixes[Math.floor(Math.random() * suffixes.length)]
    setPetName(`${randomPrefix}${randomSuffix}`)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Mint New Pet
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Mint a New Pet
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Pet Preview */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-xl text-primary-foreground font-bold">
                      {petName ? petName.charAt(0).toUpperCase() : "?"}
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-lg">{petName || "Your New Pet"}</h3>
                  <p className="text-sm text-muted-foreground">Level 1 • Common Rarity</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Name Input */}
          <div className="space-y-2">
            <Label htmlFor="petName">Pet Name</Label>
            <div className="flex gap-2">
              <Input
                id="petName"
                placeholder="Enter pet name..."
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                maxLength={20}
                className="flex-1"
              />
              <Button type="button" variant="outline" onClick={generateRandomName} disabled={isSubmitting}>
                Random
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Choose a unique name for your pet (max 20 characters)</p>
          </div>

          {/* Mint Info */}
          <Card className="bg-muted/50">
            <CardContent className="pt-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Mint Cost:</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Starting Level:</span>
                  <span className="font-medium">1</span>
                </div>
                <div className="flex justify-between">
                  <span>Starting Energy:</span>
                  <span className="font-medium">100</span>
                </div>
                <div className="flex justify-between">
                  <span>Rarity:</span>
                  <span className="font-medium">Common</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!petName.trim() || isSubmitting || isLoading} className="flex-1 gap-2">
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Minting...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Mint Pet
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
