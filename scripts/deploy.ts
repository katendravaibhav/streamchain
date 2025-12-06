const hre = require('hardhat');

async function main() {
  console.log('Deploying StreamChain contracts...');

  // Get deployer
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with account:', deployer.address);

  // Deploy StreamToken
  console.log('\n1. Deploying StreamToken...');
  const StreamToken = await hre.ethers.getContractFactory('StreamToken');
  const streamToken = await StreamToken.deploy();
  await streamToken.waitForDeployment();
  const streamTokenAddress = await streamToken.getAddress();
  console.log('StreamToken deployed to:', streamTokenAddress);

  // Deploy DAOModerator
  console.log('\n2. Deploying DAOModerator...');
  const DAOModerator = await hre.ethers.getContractFactory('DAOModerator');
  const daoModerator = await DAOModerator.deploy(streamTokenAddress);
  await daoModerator.waitForDeployment();
  const daoModeratorAddress = await daoModerator.getAddress();
  console.log('DAOModerator deployed to:', daoModeratorAddress);

  // Deploy CreatorFactory
  console.log('\n3. Deploying CreatorFactory...');
  const CreatorFactory = await hre.ethers.getContractFactory('CreatorFactory');
  const creatorFactory = await CreatorFactory.deploy(deployer.address); // Platform address
  await creatorFactory.waitForDeployment();
  const creatorFactoryAddress = await creatorFactory.getAddress();
  console.log('CreatorFactory deployed to:', creatorFactoryAddress);

  // Transfer some tokens to DAOModerator for rewards
  console.log('\n4. Transferring tokens to DAOModerator for rewards...');
  const rewardAmount = hre.ethers.parseEther('10000000'); // 10M tokens for rewards
  await streamToken.transfer(daoModeratorAddress, rewardAmount);
  console.log('Transferred 10M tokens to DAOModerator');

  console.log('\n=== Deployment Summary ===');
  console.log('StreamToken:', streamTokenAddress);
  console.log('DAOModerator:', daoModeratorAddress);
  console.log('CreatorFactory:', creatorFactoryAddress);
  console.log('Platform Address:', deployer.address);

  console.log('\n=== Add these to your .env file ===');
  console.log(`NEXT_PUBLIC_STREAM_TOKEN_ADDRESS=${streamTokenAddress}`);
  console.log(`NEXT_PUBLIC_DAO_MODERATOR_ADDRESS=${daoModeratorAddress}`);
  console.log(`NEXT_PUBLIC_CREATOR_FACTORY_ADDRESS=${creatorFactoryAddress}`);

  // Verify contracts on Etherscan (if not local network)
  if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
    console.log('\n=== Waiting for block confirmations ===');
    await streamToken.deploymentTransaction().wait(6);
    await daoModerator.deploymentTransaction().wait(6);
    await creatorFactory.deploymentTransaction().wait(6);

    console.log('\n=== Verifying contracts on Etherscan ===');
    
    try {
      await hre.run('verify:verify', {
        address: streamTokenAddress,
        constructorArguments: [],
      });
      console.log('StreamToken verified');
    } catch (e) {
      console.log('StreamToken verification failed:', (e as Error).message);
    }

    try {
      await hre.run('verify:verify', {
        address: daoModeratorAddress,
        constructorArguments: [streamTokenAddress],
      });
      console.log('DAOModerator verified');
    } catch (e) {
      console.log('DAOModerator verification failed:', (e as Error).message);
    }

    try {
      await hre.run('verify:verify', {
        address: creatorFactoryAddress,
        constructorArguments: [deployer.address],
      });
      console.log('CreatorFactory verified');
    } catch (e) {
      console.log('CreatorFactory verification failed:', (e as Error).message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

module.exports = main;
