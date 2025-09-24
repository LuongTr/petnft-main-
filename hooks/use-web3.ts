"use client"

import { useState, useEffect, useCallback } from "react"
import {
  connectWallet,
  getCurrentAccount,
  initializeWeb3,
  checkMetaMaskAvailability,
  isMetaMaskLocked,
  type Pet,
  getUserPets,
  mintPet,
  feedPet,
  levelUpPet,
} from "@/lib/web3"

interface Web3State {
  account: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
  pets: Pet[]
  isMetaMaskAvailable: boolean
  isMetaMaskLocked: boolean
}

export const useWeb3 = () => {
  const [state, setState] = useState<Web3State>({
    account: null,
    isConnected: false,
    isLoading: false,
    error: null,
    pets: [],
    isMetaMaskAvailable: false,
    isMetaMaskLocked: true,
  })

  useEffect(() => {
    const init = async () => {
      // Check MetaMask availability first
      const isAvailable = checkMetaMaskAvailability()
      setState((prev) => ({ ...prev, isMetaMaskAvailable: isAvailable }))

      if (!isAvailable) {
        setState((prev) => ({
          ...prev,
          error: "MetaMask not detected. Please install MetaMask to use this app.",
        }))
        return
      }

      try {
        // Check if MetaMask is locked
        const isLocked = await isMetaMaskLocked()
        setState((prev) => ({ ...prev, isMetaMaskLocked: isLocked }))

        if (!isLocked) {
          // Try to initialize and get current account
          await initializeWeb3()
          const account = await getCurrentAccount()
          if (account) {
            setState((prev) => ({
              ...prev,
              account,
              isConnected: true,
              error: null,
            }))
            await loadUserPets(account)
          }
        }
      } catch (error: any) {
        console.error("Web3 initialization failed:", error)
        // Don't set error for initialization failures, let user connect manually
        setState((prev) => ({ ...prev, error: null }))
      }
    }

    init()
  }, [])

  // Initialize Web3 on mount
  useEffect(() => {
    const init = async () => {
      try {
        await initializeWeb3()
        const account = await getCurrentAccount()
        if (account) {
          setState((prev) => ({
            ...prev,
            account,
            isConnected: true,
          }))
          await loadUserPets(account)
        }
      } catch (error) {
        console.error("Web3 initialization failed:", error)
      }
    }

    init()
  }, [])

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          setState((prev) => ({
            ...prev,
            account: null,
            isConnected: false,
            pets: [],
          }))
        } else {
          setState((prev) => ({
            ...prev,
            account: accounts[0],
            isConnected: true,
          }))
          loadUserPets(accounts[0])
        }
      }

      window.ethereum.on("accountsChanged", handleAccountsChanged)
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
      }
    }
  }, [])

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const account = await connectWallet()
      setState((prev) => ({
        ...prev,
        account,
        isConnected: true,
        isLoading: false,
        isMetaMaskLocked: false,
        error: null,
      }))
      await loadUserPets(account)
    } catch (error: any) {
      console.error("Connection failed:", error)
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to connect wallet",
        isLoading: false,
      }))
    }
  }, [])

  const retry = useCallback(async () => {
    setState((prev) => ({ ...prev, error: null }))
    await connect()
  }, [connect])

  const loadUserPets = useCallback(async (userAddress: string) => {
    try {
      const pets = await getUserPets(userAddress)
      setState((prev) => ({ ...prev, pets }))
    } catch (error) {
      console.error("Failed to load user pets:", error)
    }
  }, [])

  const createPet = useCallback(
    async (name: string) => {
      if (!state.account) throw new Error("Wallet not connected")

      setState((prev) => ({ ...prev, isLoading: true, error: null }))

      try {
        await mintPet(name)
        await loadUserPets(state.account)
        setState((prev) => ({ ...prev, isLoading: false }))
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to mint pet",
          isLoading: false,
        }))
        throw error
      }
    },
    [state.account, loadUserPets],
  )

  const feedPetAction = useCallback(
    async (petId: number) => {
      if (!state.account) throw new Error("Wallet not connected")

      setState((prev) => ({ ...prev, isLoading: true, error: null }))

      try {
        await feedPet(petId)
        await loadUserPets(state.account)
        setState((prev) => ({ ...prev, isLoading: false }))
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to feed pet",
          isLoading: false,
        }))
        throw error
      }
    },
    [state.account, loadUserPets],
  )

  const levelUpPetAction = useCallback(
    async (petId: number) => {
      if (!state.account) throw new Error("Wallet not connected")

      setState((prev) => ({ ...prev, isLoading: true, error: null }))

      try {
        await levelUpPet(petId)
        await loadUserPets(state.account)
        setState((prev) => ({ ...prev, isLoading: false }))
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : "Failed to level up pet",
          isLoading: false,
        }))
        throw error
      }
    },
    [state.account, loadUserPets],
  )

  const refreshPets = useCallback(async () => {
    if (state.account) {
      await loadUserPets(state.account)
    }
  }, [state.account, loadUserPets])

  return {
    ...state,
    connect,
    retry,
    createPet,
    feedPet: feedPetAction,
    levelUpPet: levelUpPetAction,
    refreshPets,
  }
}
