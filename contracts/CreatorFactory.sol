// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./CreatorContract.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CreatorFactory
 * @dev Factory contract to deploy individual creator contracts
 */
contract CreatorFactory is Ownable {
    // Mapping of creator address to their contract
    mapping(address => address) public creatorContracts;
    address[] public allCreators;
    
    // Platform settings
    address public platformAddress;
    uint256 public deploymentFee;
    
    // Events
    event CreatorContractDeployed(address indexed creator, address indexed contractAddress, string creatorName);
    event DeploymentFeeUpdated(uint256 newFee);
    
    constructor(address _platformAddress) Ownable(msg.sender) {
        platformAddress = _platformAddress;
        deploymentFee = 0.01 ether; // Small fee to prevent spam
    }
    
    /**
     * @dev Deploy a new creator contract
     */
    function deployCreatorContract(string memory _creatorName) external payable returns (address) {
        require(creatorContracts[msg.sender] == address(0), "Creator contract already exists");
        require(msg.value >= deploymentFee, "Insufficient deployment fee");
        
        CreatorContract newContract = new CreatorContract(
            msg.sender,
            platformAddress,
            _creatorName
        );
        
        address contractAddress = address(newContract);
        creatorContracts[msg.sender] = contractAddress;
        allCreators.push(msg.sender);
        
        // Send deployment fee to platform
        if (msg.value > 0) {
            (bool success, ) = platformAddress.call{value: msg.value}("");
            require(success, "Fee transfer failed");
        }
        
        emit CreatorContractDeployed(msg.sender, contractAddress, _creatorName);
        
        return contractAddress;
    }
    
    /**
     * @dev Get creator contract address
     */
    function getCreatorContract(address _creator) external view returns (address) {
        return creatorContracts[_creator];
    }
    
    /**
     * @dev Check if creator has deployed a contract
     */
    function hasCreatorContract(address _creator) external view returns (bool) {
        return creatorContracts[_creator] != address(0);
    }
    
    /**
     * @dev Get all creators
     */
    function getAllCreators() external view returns (address[] memory) {
        return allCreators;
    }
    
    /**
     * @dev Update deployment fee
     */
    function updateDeploymentFee(uint256 _newFee) external onlyOwner {
        deploymentFee = _newFee;
        emit DeploymentFeeUpdated(_newFee);
    }
    
    /**
     * @dev Update platform address
     */
    function updatePlatformAddress(address _newAddress) external onlyOwner {
        platformAddress = _newAddress;
    }
}
