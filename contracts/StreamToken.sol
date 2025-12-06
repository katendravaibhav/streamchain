// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StreamToken
 * @dev Platform governance and moderation token
 */
contract StreamToken is ERC20, Ownable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 * 10**18; // 1 billion tokens
    uint256 public constant MAX_SUPPLY = 10_000_000_000 * 10**18; // 10 billion max
    
    // Staking for creators
    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public stakingTimestamp;
    
    // Rewards
    uint256 public constant STAKING_REWARD_RATE = 5; // 5% APY
    
    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount, uint256 reward);
    
    constructor() ERC20("StreamChain Token", "STREAM") Ownable(msg.sender) {
        _mint(msg.sender, INITIAL_SUPPLY);
    }
    
    /**
     * @dev Stake tokens for platform benefits
     */
    function stake(uint256 _amount) external {
        require(_amount > 0, "Cannot stake 0");
        require(balanceOf(msg.sender) >= _amount, "Insufficient balance");
        
        // Claim existing rewards
        if (stakedBalance[msg.sender] > 0) {
            _claimRewards();
        }
        
        _transfer(msg.sender, address(this), _amount);
        stakedBalance[msg.sender] += _amount;
        stakingTimestamp[msg.sender] = block.timestamp;
        
        emit Staked(msg.sender, _amount);
    }
    
    /**
     * @dev Unstake tokens and claim rewards
     */
    function unstake(uint256 _amount) external {
        require(_amount > 0, "Cannot unstake 0");
        require(stakedBalance[msg.sender] >= _amount, "Insufficient staked balance");
        
        uint256 reward = _claimRewards();
        
        stakedBalance[msg.sender] -= _amount;
        _transfer(address(this), msg.sender, _amount);
        
        emit Unstaked(msg.sender, _amount, reward);
    }
    
    /**
     * @dev Calculate pending rewards
     */
    function pendingRewards(address _user) public view returns (uint256) {
        if (stakedBalance[_user] == 0) return 0;
        
        uint256 stakingDuration = block.timestamp - stakingTimestamp[_user];
        uint256 reward = (stakedBalance[_user] * STAKING_REWARD_RATE * stakingDuration) / (365 days * 100);
        
        return reward;
    }
    
    /**
     * @dev Claim staking rewards
     */
    function _claimRewards() private returns (uint256) {
        uint256 reward = pendingRewards(msg.sender);
        
        if (reward > 0 && totalSupply() + reward <= MAX_SUPPLY) {
            _mint(msg.sender, reward);
            stakingTimestamp[msg.sender] = block.timestamp;
        }
        
        return reward;
    }
    
    /**
     * @dev Claim rewards without unstaking
     */
    function claimRewards() external {
        require(stakedBalance[msg.sender] > 0, "No staked balance");
        _claimRewards();
    }
    
    /**
     * @dev Mint new tokens (for rewards, only owner)
     */
    function mint(address _to, uint256 _amount) external onlyOwner {
        require(totalSupply() + _amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(_to, _amount);
    }
}
