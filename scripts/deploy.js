const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with account:", deployer.address);

  const PetNFT = await hre.ethers.getContractFactory("PetNFT");
  const petNFT = await PetNFT.deploy(deployer.address);

  // 👇 Thay vì deployed()
  await petNFT.waitForDeployment();

  console.log("PetNFT deployed to contract address:", await petNFT.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
