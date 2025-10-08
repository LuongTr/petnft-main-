// src/App.jsx
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // <-- update after deploy

const ABI = [
  "function publicMint(string memory name, string memory tokenURI) public returns (uint256)",
  "function mintPet(address to, string memory name, string memory tokenURI) public returns (uint256)",
  "function feedPet(uint256 tokenId) public",
  "function trainPet(uint256 tokenId, uint16 energySpent) public",
  "function levelUp(uint256 tokenId) public",
  "function evolve(uint256 tokenId) public",
  "function getPet(uint256 tokenId) public view returns (string,uint16,uint32,uint16,uint16,uint16,uint16,uint16,uint8,uint8,bool)",
  "event PetMinted(address indexed owner, uint256 indexed tokenId, uint8 rarity, uint8 element)"
];

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);

  const [mintName, setMintName] = useState("");
  const [tokenIdInput, setTokenIdInput] = useState("");
  const [pet, setPet] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      console.log("MetaMask detected");
      const p = new ethers.BrowserProvider(window.ethereum);
      setProvider(p);
    } else {
      console.warn("MetaMask not found");
    }
  }, []);

  async function connect() {
    if (!provider) {
      alert("Please install MetaMask.");
      return;
    }
    try {
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const _signer = await provider.getSigner();
      const address = await _signer.getAddress();
      setSigner(_signer);
      setAccount(address);
      const c = new ethers.Contract(CONTRACT_ADDRESS, ABI, _signer);
      setContract(c);
      console.log("Connected", address);
    } catch (err) {
      console.error("Connect error", err);
    }
  }

  // Build a simple data URI tokenURI (prototype) — you can replace with IPFS later
  function makeTokenURI(name) {
    const meta = {
      name,
      description: "A starter pet from Pet NFT Prototype",
      image: "" // optional svg/dataUri here
    };
    return "data:application/json," + encodeURIComponent(JSON.stringify(meta));
  }

  async function mint() {
    if (!contract || !account) {
      alert("Connect wallet first");
      return;
    }
    if (!mintName || mintName.trim().length === 0) {
      alert("Enter a name for your pet");
      return;
    }

    try {
      setStatus("Sending mint transaction...");
      const tokenURI = makeTokenURI(mintName.trim());
      const tx = await contract.publicMint(mintName.trim(), tokenURI);
      console.log("Mint tx sent:", tx.hash);
      setStatus("Waiting for confirmation...");
      const receipt = await tx.wait();
      console.log("Receipt:", receipt);

      // Parse PetMinted event from receipt via contract.interface
      let foundTokenId = null;
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed && parsed.name === "PetMinted") {
            // event: (owner, tokenId, rarity, element)
            foundTokenId = parsed.args[1].toString();
            console.log("PetMinted event parsed:", parsed.args);
            break;
          }
        } catch (e) {
          // not all logs belong to this contract interface
          continue;
        }
      }

      if (!foundTokenId) {
        // fallback: if not found in logs, try total minted heuristic
        setStatus("Minted but couldn't find tokenId in logs. Try loading manually.");
      } else {
        setTokenIdInput(foundTokenId);
        setStatus("Mint successful! tokenId = " + foundTokenId);
        await fetchPet(foundTokenId);
      }
    } catch (err) {
      console.error("Mint error:", err);
      setStatus("Mint failed: " + (err && err.message ? err.message : err));
    }
  }

  async function fetchPet(id) {
    if (!contract) {
      alert("Contract not connected");
      return;
    }
    if (!id || isNaN(Number(id))) {
      alert("Invalid tokenId");
      return;
    }
    try {
      setStatus("Loading pet #" + id + "...");
      const p = await contract.getPet(Number(id));
      // p = [name, level, xp, energy, hp, atk, def, speed, element, rarity, evolved]
      const mapped = {
        name: p[0],
        level: p[1].toString(),
        xp: p[2].toString(),
        energy: p[3].toString(),
        hp: p[4].toString(),
        atk: p[5].toString(),
        def: p[6].toString(),
        speed: p[7].toString(),
        element: Number(p[8]),
        rarity: Number(p[9]),
        evolved: Boolean(p[10])
      };
      setPet(mapped);
      setStatus("Loaded pet #" + id);
    } catch (err) {
      console.error("Fetch pet error", err);
      setStatus("Failed to load pet: " + (err && err.message ? err.message : err));
    }
  }

  async function feed() {
    if (!contract || !tokenIdInput) return alert("Load a tokenId first");
    try {
      setStatus("Sending feed tx...");
      const tx = await contract.feedPet(Number(tokenIdInput));
      await tx.wait();
      setStatus("Feed confirmed");
      await fetchPet(tokenIdInput);
    } catch (err) {
      console.error("Feed error", err);
      setStatus("Feed failed: " + (err && err.message ? err.message : err));
    }
  }

  async function levelUp() {
    if (!contract || !tokenIdInput) return alert("Load a tokenId first");
    try {
      setStatus("Sending levelUp tx...");
      const tx = await contract.levelUp(Number(tokenIdInput));
      await tx.wait();
      setStatus("LevelUp confirmed");
      await fetchPet(tokenIdInput);
    } catch (err) {
      console.error("LevelUp error", err);
      setStatus("LevelUp failed: " + (err && err.message ? err.message : err));
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>NFT Pet Prototype — Mint Fix</h2>
      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <div>
          Connected: <b>{account}</b>
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <input
          placeholder="Pet name"
          value={mintName}
          onChange={(e) => setMintName(e.target.value)}
        />
        <button onClick={mint} style={{ marginLeft: 8 }}>
          Mint Starter Pet
        </button>
      </div>

      <div style={{ marginTop: 12 }}>
        <input
          placeholder="tokenId"
          value={tokenIdInput}
          onChange={(e) => setTokenIdInput(e.target.value)}
        />
        <button onClick={() => fetchPet(tokenIdInput)}>Load Pet</button>
        <button onClick={feed} style={{ marginLeft: 8 }}>
          Feed Pet
        </button>
        <button onClick={levelUp} style={{ marginLeft: 8 }}>
          Level Up
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <b>Status:</b> {status}
      </div>

      {pet && (
        <div style={{ marginTop: 16 }}>
          <h3>Pet #{tokenIdInput} — {pet.name}</h3>
          <div>Level: {pet.level}</div>
          <div>XP: {pet.xp}</div>
          <div>Energy: {pet.energy}</div>
          <div>HP: {pet.hp}</div>
          <div>ATK: {pet.atk}</div>
          <div>DEF: {pet.def}</div>
          <div>Speed: {pet.speed}</div>
          <div>Element (index): {pet.element}</div>
          <div>Rarity (index): {pet.rarity}</div>
          <div>Evolved: {pet.evolved ? "Yes" : "No"}</div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
export default App;
