import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ethers } from "ethers";

// ⚡ Update đúng contract address sau khi deploy
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// ⚡ ABI chuẩn khớp với contract PetNFT bạn gửi ở trên
const ABI = [
  "function mintPet(address to, string memory name, string memory tokenURI) public returns (uint256)",
  "function feedPet(uint256 tokenId) public",
  "function trainPet(uint256 tokenId, uint16 energySpent) public",
  "function levelUp(uint256 tokenId) public",
  "function evolve(uint256 tokenId) public",
  "function getPet(uint256 tokenId) public view returns (string,uint16,uint32,uint16,uint16,uint16,uint16,uint16,uint8,uint8,bool)",
  "event PetMinted(address indexed owner, uint256 indexed tokenId, uint8 rarity, uint8 element)"
];

function App() {
  const [provider, setProvider] = useState();
  const [signer, setSigner] = useState();
  const [contract, setContract] = useState();
  const [account, setAccount] = useState();
  const [tokenId, setTokenId] = useState("");
  const [pet, setPet] = useState(null);

  // detect metamask
  useEffect(() => {
    if (window.ethereum) {
      console.log("✅ MetaMask detected");
      const p = new ethers.BrowserProvider(window.ethereum);
      setProvider(p);
    } else {
      console.error("❌ MetaMask not found. Please install it!");
    }
  }, []);

  // connect wallet
  async function connect() {
  if (!window.ethereum) {
    alert("MetaMask chưa được cài đặt!");
    return;
  }

  try {
    // ❗ Đảm bảo luôn hỏi lại, kể cả đã connected trước đó
    await window.ethereum.request({
      method: "wallet_requestPermissions",
      params: [{ eth_accounts: {} }],
    });

    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    console.log("Accounts:", accounts);

    const signer = await provider.getSigner();
    setSigner(signer);

    const address = await signer.getAddress();
    setAccount(address);

    const c = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    setContract(c);

    console.log("✅ Connected to contract at:", CONTRACT_ADDRESS);
  } catch (err) {
    console.error("Connect error:", err);
  }
}


  // mint starter pet
  async function mint() {
    if (!contract || !account) return alert("⚠️ Connect wallet first!");

    try {
      const tokenURI =
        'data:application/json,{"name":"Starter Pet","description":"A prototype pet"}';
      const tx = await contract.mintPet(account, "Starter Pet", tokenURI);
      console.log("Mint tx sent:", tx.hash);

      const receipt = await tx.wait();
      console.log("Mint confirmed:", receipt);

      // lấy tokenId từ log Transfer event
      const transferEvent = receipt.logs.find((log) =>
        log.fragment?.name === "Transfer"
      );
      if (transferEvent) {
        const id = transferEvent.args.tokenId.toString();
        console.log("New Pet minted with tokenId:", id);
        setTokenId(id);
        fetchPet(id);
      }
    } catch (err) {
      console.error("Mint error:", err);
    }
  }

  // feed pet
  async function feed() {
    if (!contract || !tokenId) return alert("⚠️ No pet to feed!");
    try {
      const tx = await contract.feedPet(Number(tokenId));
      console.log("Feed tx:", tx.hash);
      await tx.wait();
      console.log("Feed confirmed");
      fetchPet(tokenId);
    } catch (err) {
      console.error("Feed error:", err);
    }
  }

  // level up pet
  async function levelUp() {
    if (!contract || !tokenId) return alert("⚠️ No pet to level up!");
    try {
      const tx = await contract.levelUp(Number(tokenId));
      console.log("LevelUp tx:", tx.hash);
      await tx.wait();
      console.log("LevelUp confirmed");
      fetchPet(tokenId);
    } catch (err) {
      console.error("LevelUp error:", err);
    }
  }

  // fetch pet info
  async function fetchPet(id) {
    if (!contract) return;
    try {
      const p = await contract.getPet(Number(id));
      console.log("Fetched pet:", p);
      setPet({
        name: p[0],
        level: p[1].toString(),
        energy: p[2].toString(),
      });
    } catch (err) {
      console.error("Fetch pet error:", err);
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>🐶 NFT Pet Prototype</h2>

      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <div>✅ Connected: {account}</div>
      )}

      <div style={{ marginTop: 16 }}>
        <button onClick={mint}>Mint Starter Pet</button>
      </div>

      <div style={{ marginTop: 16 }}>
        <input
          placeholder="tokenId"
          value={tokenId}
          onChange={(e) => setTokenId(e.target.value)}
        />
        <button onClick={() => fetchPet(tokenId)}>Load Pet</button>
        <button onClick={feed}>Feed Pet</button>
        <button onClick={levelUp}>Level Up</button>
      </div>

      {pet && (
        <div style={{ marginTop: 16 }}>
          <h3>🐾 Pet Info</h3>
          <div>Name: {pet.name}</div>
          <div>Level: {pet.level}</div>
          <div>Energy: {pet.energy}</div>
        </div>
      )}

      <hr />
      <p style={{ fontSize: 14, color: "#555" }}>
        Prototype: More mechanics (battle, rarity, stats) can be implemented
        later. Keep gas usage low by running most logic off-chain.
      </p>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
export default App;
