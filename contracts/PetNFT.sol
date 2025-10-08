// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/*
  PetNFT — prototype contract (mint fix)
  - Provides publicMint(name, tokenURI) so any wallet can mint to themselves.
  - Keeps owner-only mintPet(...) for admin mints.
  - Emits PetMinted with tokenId so frontend can parse it from tx receipt.
  - getPet(...) returns flattened tuple for easy ABI consumption.
*/

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract PetNFT is ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    enum Element { Neutral, Fire, Water, Earth, Wind, Electric }
    enum Rarity { Common, Rare, Epic, Legendary }

    struct Stats {
        uint16 hp;
        uint16 atk;
        uint16 def;
        uint16 speed;
    }

    struct Pet {
        string name;
        uint16 level;
        uint32 xp;
        uint16 energy;
        Stats stats;
        Element element;
        Rarity rarity;
        bool evolved;
    }

    mapping(uint256 => Pet) public pets;

    // Events (include tokenId)
    event PetMinted(address indexed owner, uint256 indexed tokenId, uint8 rarity, uint8 element);
    event PetFed(uint256 indexed tokenId, uint16 newEnergy);
    event PetTrained(uint256 indexed tokenId, uint32 newXp);
    event PetLeveledUp(uint256 indexed tokenId, uint16 newLevel);
    event PetEvolved(uint256 indexed tokenId, uint16 newLevel);

    uint8 constant ELEMENT_COUNT = 6; // Neutral + Fire + Water + Earth + Wind + Electric

    constructor(address initialOwner) ERC721("PetNFT", "PET") Ownable(initialOwner) {
        _tokenIdCounter = 1;
    }

    // -------------------------
    // internal helpers
    // -------------------------
    function _rand(uint256 seed, uint256 modulus) internal view returns (uint256) {
        return uint256(keccak256(abi.encodePacked(block.timestamp, block.difficulty, seed))) % modulus;
    }

    function _pickRarity(uint256 seed) internal view returns (Rarity) {
        uint256 r = _rand(seed, 100);
        if (r > 97) return Rarity.Legendary;
        if (r > 88) return Rarity.Epic;
        if (r > 60) return Rarity.Rare;
        return Rarity.Common;
    }

    function _pickElement(uint256 seed) internal view returns (Element) {
        uint256 r = _rand(seed + 7, uint256(type(uint256).max));
        uint8 index = uint8(r % ELEMENT_COUNT);
        return Element(index);
    }

    function _baseStatByRarity(Rarity rarity, uint256 seed) internal view returns (Stats memory) {
        uint16 hpBase;
        uint16 atkBase;
        uint16 defBase;
        uint16 speedBase;
        if (rarity == Rarity.Common) {
            hpBase = 50 + uint16(_rand(seed+1, 51));    // 50-100
            atkBase = 8 + uint16(_rand(seed+2, 6));     // 8-13
            defBase = 5 + uint16(_rand(seed+3, 6));     // 5-10
            speedBase = 5 + uint16(_rand(seed+4, 6));   // 5-10
        } else if (rarity == Rarity.Rare) {
            hpBase = 80 + uint16(_rand(seed+1, 61));    // 80-140
            atkBase = 12 + uint16(_rand(seed+2, 8));    // 12-19
            defBase = 9 + uint16(_rand(seed+3, 8));     // 9-16
            speedBase = 8 + uint16(_rand(seed+4, 8));   // 8-15
        } else if (rarity == Rarity.Epic) {
            hpBase = 130 + uint16(_rand(seed+1, 71));   // 130-200
            atkBase = 18 + uint16(_rand(seed+2, 10));   // 18-27
            defBase = 14 + uint16(_rand(seed+3, 10));   // 14-23
            speedBase = 12 + uint16(_rand(seed+4, 8));  // 12-19
        } else {
            hpBase = 220 + uint16(_rand(seed+1, 101));  // 220-320
            atkBase = 26 + uint16(_rand(seed+2, 12));   // 26-37
            defBase = 20 + uint16(_rand(seed+3, 12));   // 20-31
            speedBase = 16 + uint16(_rand(seed+4, 10)); // 16-25
        }
        return Stats(hpBase, atkBase, defBase, speedBase);
    }

    function xpToLevel(uint16 level) public pure returns (uint32) {
        return uint32(50 * level * level);
    }

    // -------------------------
    // Minting
    // -------------------------

    /// Owner-only mint (admin)
    function mintPet(
        address to,
        string memory name,
        string memory tokenURI
    ) public onlyOwner returns (uint256) {
        return _mintInternal(to, name, tokenURI);
    }

    /// Public mint (anyone) — mints to msg.sender
    function publicMint(
        string memory name,
        string memory tokenURI
    ) public returns (uint256) {
        return _mintInternal(msg.sender, name, tokenURI);
    }

    function _mintInternal(address to, string memory name, string memory tokenURI) internal returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);

        Rarity rarity = _pickRarity(tokenId);
        Element element = _pickElement(tokenId);
        Stats memory s = _baseStatByRarity(rarity, tokenId);

        pets[tokenId] = Pet({
            name: name,
            level: 1,
            xp: 0,
            energy: 100,
            stats: s,
            element: element,
            rarity: rarity,
            evolved: false
        });

        emit PetMinted(to, tokenId, uint8(rarity), uint8(element));
        return tokenId;
    }

    // -------------------------
    // Pet actions (feed/train/level/evolve)
    // -------------------------
    function feedPet(uint256 tokenId) public {
        require(_ownerOf(tokenId) != address(0), "Nonexistent token");
        require(ownerOf(tokenId) == msg.sender, "Not your pet!");
        Pet storage p = pets[tokenId];
        if (p.energy + 20 > 200) p.energy = 200;
        else p.energy += 20;
        emit PetFed(tokenId, p.energy);
    }

    function trainPet(uint256 tokenId, uint16 energySpent) public {
        require(_ownerOf(tokenId) != address(0), "Nonexistent token");
        require(ownerOf(tokenId) == msg.sender, "Not your pet!");
        Pet storage p = pets[tokenId];
        require(energySpent > 0 && p.energy >= energySpent, "Not enough energy");

        uint32 gainedXp = uint32(energySpent) * 10;
        p.energy -= energySpent;
        p.xp += gainedXp;

        emit PetTrained(tokenId, p.xp);
        _tryLevelUp(tokenId);
    }

    function levelUp(uint256 tokenId) public {
        require(_ownerOf(tokenId) != address(0), "Nonexistent token");
        require(ownerOf(tokenId) == msg.sender, "Not your pet!");
        _tryLevelUp(tokenId);
    }

    function _tryLevelUp(uint256 tokenId) internal {
        Pet storage p = pets[tokenId];
        uint16 currentLevel = p.level;
        uint32 needed = xpToLevel(currentLevel);
        bool leveled = false;
        while (p.xp >= needed && needed > 0) {
            p.xp -= needed;
            p.level += 1;
            p.stats.hp = uint16(p.stats.hp + uint16(5 + _rand(tokenId + p.level, 6)));
            p.stats.atk = uint16(p.stats.atk + uint16(1 + _rand(tokenId + p.level + 1, 3)));
            p.stats.def = uint16(p.stats.def + uint16(1 + _rand(tokenId + p.level + 2, 3)));
            p.stats.speed = uint16(p.stats.speed + uint16(1 + _rand(tokenId + p.level + 3, 2)));
            leveled = true;
            currentLevel = p.level;
            needed = xpToLevel(currentLevel);
        }
        if (leveled) emit PetLeveledUp(tokenId, p.level);
    }

    function evolve(uint256 tokenId) public {
        require(_ownerOf(tokenId) != address(0), "Nonexistent token");
        require(ownerOf(tokenId) == msg.sender, "Not your pet!");
        Pet storage p = pets[tokenId];
        require(!p.evolved, "Already evolved");
        require(p.level >= 10, "Need level >= 10 to evolve");

        p.stats.hp = uint16(p.stats.hp + uint16(50 + _rand(tokenId, 51)));
        p.stats.atk = uint16(p.stats.atk + uint16(8 + _rand(tokenId+1, 6)));
        p.stats.def = uint16(p.stats.def + uint16(6 + _rand(tokenId+2, 6)));
        p.stats.speed = uint16(p.stats.speed + uint16(4 + _rand(tokenId+3, 4)));

        if (p.rarity == Rarity.Common) p.rarity = Rarity.Rare;
        else if (p.rarity == Rarity.Rare) p.rarity = Rarity.Epic;
        else if (p.rarity == Rarity.Epic) p.rarity = Rarity.Legendary;

        p.evolved = true;
        emit PetEvolved(tokenId, p.level);
    }

    // -------------------------
    // Getter
    // -------------------------
    function getPet(uint256 tokenId)
        public
        view
        returns (
            string memory name,
            uint16 level,
            uint32 xp,
            uint16 energy,
            uint16 hp,
            uint16 atk,
            uint16 defStat,
            uint16 speed,
            uint8 element,
            uint8 rarity,
            bool evolved
        )
    {
        require(_ownerOf(tokenId) != address(0), "Nonexistent token");
        Pet storage p = pets[tokenId];
        name = p.name;
        level = p.level;
        xp = p.xp;
        energy = p.energy;
        hp = p.stats.hp;
        atk = p.stats.atk;
        defStat = p.stats.def;
        speed = p.stats.speed;
        element = uint8(p.element);
        rarity = uint8(p.rarity);
        evolved = p.evolved;
    }

    function setTokenURI(uint256 tokenId, string memory tokenURI) public onlyOwner {
        _setTokenURI(tokenId, tokenURI);
    }

    function totalMinted() public view returns (uint256) {
        return _tokenIdCounter - 1;
    }
}
