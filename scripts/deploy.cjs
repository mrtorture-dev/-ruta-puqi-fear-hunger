const { ethers } = require("hardhat");

async function main() {
  console.log("Desplegando DungeonSurvivalNFT en Arbitrum Sepolia...");

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");

  const NFT = await ethers.getContractFactory("DungeonSurvivalNFT");
  const nft = await NFT.deploy();
  await nft.waitForDeployment();

  const address = await nft.getAddress();
  console.log("✅ Contrato desplegado en:", address);
  console.log("");
  console.log("👉 Copia esta dirección y pégala en src/app/[lang]/page.tsx");
  console.log("   const CONTRACT_ADDRESS = \"" + address + "\";");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
