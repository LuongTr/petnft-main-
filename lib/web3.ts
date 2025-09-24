import { ethers } from "ethers"

// Contract configuration - update these addresses based on your deployment
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"
export const CONTRACT_ABI = [
  {
    inputs: [],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "sender",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
    ],
    name: "ERC721IncorrectOwner",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "operator",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "ERC721InsufficientApproval",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "approver",
        type: "address",
      },
    ],
    name: "ERC721InvalidApprover",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "operator",
        type: "address",
      },
    ],
    name: "ERC721InvalidOperator",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
    ],
    name: "ERC721InvalidOwner",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "receiver",
        type: "address",
      },
    ],
    name: "ERC721InvalidReceiver",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "sender",
        type: "address",
      },
    ],
    name: "ERC721InvalidSender",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "ERC721NonexistentToken",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
    ],
    name: "OwnableInvalidOwner",
    type: "error",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "account",
        type: "address",
      },
    ],
    name: "OwnableUnauthorizedAccount",
    type: "error",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "approved",
        type: "address",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "Approval",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "operator",
        type: "address",
      },
      {
        indexed: false,
        internalType: "bool",
        name: "approved",
        type: "bool",
      },
    ],
    name: "ApprovalForAll",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "previousOwner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "newOwner",
        type: "address",
      },
    ],
    name: "OwnershipTransferred",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "from",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        indexed: true,
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "approve",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
    ],
    name: "balanceOf",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_petId",
        type: "uint256",
      },
    ],
    name: "feedPet",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "getApproved",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_petId",
        type: "uint256",
      },
    ],
    name: "getPet",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        internalType: "address",
        name: "operator",
        type: "address",
      },
    ],
    name: "isApprovedForAll",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "_petId",
        type: "uint256",
      },
    ],
    name: "levelUp",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_to",
        type: "address",
      },
      {
        internalType: "string",
        name: "_name",
        type: "string",
      },
      {
        internalType: "string",
        name: "_tokenURI",
        type: "string",
      },
    ],
    name: "mintPet",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256",
      },
    ],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "name",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "ownerOf",
    outputs: [
      {
        internalType: "address",
        name: "",
        type: "address",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "renounceOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "from",
        type: "address",
      },
      {
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "safeTransferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "from",
        type: "address",
      },
      {
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
      {
        internalType: "bytes",
        name: "data",
        type: "bytes",
      },
    ],
    name: "safeTransferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "operator",
        type: "address",
      },
      {
        internalType: "bool",
        name: "approved",
        type: "bool",
      },
    ],
    name: "setApprovalForAll",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "bytes4",
        name: "interfaceId",
        type: "bytes4",
      },
    ],
    name: "supportsInterface",
    outputs: [
      {
        internalType: "bool",
        name: "",
        type: "bool",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "tokenURI",
    outputs: [
      {
        internalType: "string",
        name: "",
        type: "string",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "from",
        type: "address",
      },
      {
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        internalType: "uint256",
        name: "tokenId",
        type: "uint256",
      },
    ],
    name: "transferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "newOwner",
        type: "address",
      },
    ],
    name: "transferOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
]

// Pet interface based on contract structure
export interface Pet {
  id: number
  name: string
  level: number
  energy: number
  owner: string
  tokenURI?: string
}

// Web3 provider and contract instances
let provider: ethers.BrowserProvider | null = null
let signer: ethers.JsonRpcSigner | null = null
let contract: ethers.Contract | null = null

export const checkMetaMaskAvailability = (): boolean => {
  return typeof window !== "undefined" && !!window.ethereum
}

export const isMetaMaskLocked = async (): Promise<boolean> => {
  if (!checkMetaMaskAvailability()) return true

  try {
    const accounts = await window.ethereum.request({ method: "eth_accounts" })
    return accounts.length === 0
  } catch {
    return true
  }
}

// Initialize Web3 connection with better error handling
export const initializeWeb3 = async () => {
  if (!checkMetaMaskAvailability()) {
    throw new Error("MetaMask not detected. Please install MetaMask to continue.")
  }

  try {
    // Check if MetaMask is locked
    const isLocked = await isMetaMaskLocked()
    if (isLocked) {
      console.log("MetaMask is locked, user needs to connect manually")
      return null
    }

    provider = new ethers.BrowserProvider(window.ethereum)
    signer = await provider.getSigner()
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
    return { provider, signer, contract }
  } catch (error: any) {
    console.error("Failed to initialize Web3:", error)

    // Handle specific MetaMask errors
    if (error.code === -32002) {
      throw new Error("MetaMask is already processing a request. Please check your MetaMask extension.")
    } else if (error.code === 4001) {
      throw new Error("Connection rejected by user")
    } else if (error.message?.includes("user rejected")) {
      throw new Error("Connection rejected by user")
    }

    throw new Error(`Failed to initialize Web3: ${error.message || "Unknown error"}`)
  }
}

// Connect wallet with retry logic and better error handling
export const connectWallet = async (): Promise<string> => {
  if (!checkMetaMaskAvailability()) {
    throw new Error("MetaMask not detected. Please install MetaMask to continue.")
  }

  try {
    // First try to initialize if not already done
    if (!provider) {
      await initializeWeb3()
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    })

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts found. Please unlock MetaMask.")
    }

    return accounts[0]
  } catch (error: any) {
    console.error("Failed to connect wallet:", error)

    // Handle specific MetaMask errors
    if (error.code === -32002) {
      throw new Error("MetaMask is already processing a request. Please check your MetaMask extension and try again.")
    } else if (error.code === 4001) {
      throw new Error("Connection rejected. Please approve the connection in MetaMask.")
    } else if (error.code === -32603) {
      throw new Error("Internal error. Please try refreshing the page.")
    }

    throw new Error(error.message || "Failed to connect wallet")
  }
}

// Get current account with better error handling
export const getCurrentAccount = async (): Promise<string | null> => {
  if (!checkMetaMaskAvailability()) return null

  try {
    // Try to get accounts without requesting permission first
    const accounts = await window.ethereum.request({ method: "eth_accounts" })
    return accounts.length > 0 ? accounts[0] : null
  } catch (error) {
    console.error("Failed to get current account:", error)
    return null
  }
}

// Contract interaction functions
export const mintPet = async (name: string, tokenURI = ""): Promise<number> => {
  if (!contract || !signer) {
    throw new Error("Contract not initialized")
  }

  try {
    const address = await signer.getAddress()
    const tx = await contract.mintPet(address, name, tokenURI)
    const receipt = await tx.wait()

    // Extract token ID from Transfer event
    const transferEvent = receipt.logs.find(
      (log: any) => log.topics[0] === ethers.id("Transfer(address,address,uint256)"),
    )

    if (transferEvent) {
      return Number.parseInt(transferEvent.topics[3], 16)
    }

    throw new Error("Failed to get token ID from transaction")
  } catch (error) {
    console.error("Failed to mint pet:", error)
    throw error
  }
}

export const getPet = async (petId: number): Promise<Pet> => {
  if (!contract) {
    throw new Error("Contract not initialized")
  }

  try {
    const [name, level, energy] = await contract.getPet(petId)
    const owner = await contract.ownerOf(petId)

    return {
      id: petId,
      name,
      level: Number(level),
      energy: Number(energy),
      owner,
    }
  } catch (error) {
    console.error("Failed to get pet:", error)
    throw error
  }
}

export const feedPet = async (petId: number): Promise<void> => {
  if (!contract) {
    throw new Error("Contract not initialized")
  }

  try {
    const tx = await contract.feedPet(petId)
    await tx.wait()
  } catch (error) {
    console.error("Failed to feed pet:", error)
    throw error
  }
}

export const levelUpPet = async (petId: number): Promise<void> => {
  if (!contract) {
    throw new Error("Contract not initialized")
  }

  try {
    const tx = await contract.levelUp(petId)
    await tx.wait()
  } catch (error) {
    console.error("Failed to level up pet:", error)
    throw error
  }
}

export const getUserPets = async (userAddress: string): Promise<Pet[]> => {
  if (!contract) {
    throw new Error("Contract not initialized")
  }

  try {
    const balance = await contract.balanceOf(userAddress)
    const pets: Pet[] = []

    // Note: This is a simplified approach. In production, you'd want to use events
    // or maintain an index to efficiently get all pets owned by a user
    for (let i = 1; i <= Number(balance); i++) {
      try {
        const pet = await getPet(i)
        if (pet.owner.toLowerCase() === userAddress.toLowerCase()) {
          pets.push(pet)
        }
      } catch (error) {
        // Pet might not exist or be owned by someone else
        continue
      }
    }

    return pets
  } catch (error) {
    console.error("Failed to get user pets:", error)
    throw error
  }
}

// Utility functions
export const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export const isValidAddress = (address: string): boolean => {
  return ethers.isAddress(address)
}

// Type declarations for window.ethereum
declare global {
  interface Window {
    ethereum?: any
  }
}
