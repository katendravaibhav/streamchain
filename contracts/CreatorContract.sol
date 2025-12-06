// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CreatorContract
 * @dev Manages subscriptions, pay-per-view, and tips for individual creators
 */
contract CreatorContract is ERC721, Ownable, ReentrancyGuard {
    // Platform fee (10%)
    uint256 public constant PLATFORM_FEE = 10;
    uint256 public constant FEE_DENOMINATOR = 100;
    
    // Platform address
    address public platformAddress;
    
    // Subscription tiers
    struct SubscriptionTier {
        uint256 price;
        uint256 duration; // in seconds
        bool active;
        string tierName;
    }
    
    mapping(uint256 => SubscriptionTier) public subscriptionTiers;
    uint256 public tierCount;
    
    // User subscriptions (tokenId => expiration timestamp)
    mapping(uint256 => uint256) public subscriptionExpiration;
    uint256 private _tokenIdCounter;
    
    // Pay-per-view videos
    struct Video {
        string ipfsCid;
        uint256 price;
        bool requiresPayment;
        uint256 views;
        uint256 earnings;
    }
    
    mapping(string => Video) public videos;
    mapping(address => mapping(string => bool)) public hasAccess;
    
    // Earnings tracking
    uint256 public totalEarnings;
    uint256 public withdrawableEarnings;
    uint256 public lastWithdrawalTime;
    uint256 public constant WITHDRAWAL_DELAY = 7 days;
    
    // Events
    event SubscriptionPurchased(address indexed subscriber, uint256 indexed tokenId, uint256 tierId, uint256 expiration);
    event VideoAccessed(address indexed viewer, string indexed videoCid, uint256 price);
    event TipReceived(address indexed tipper, uint256 amount, string message);
    event EarningsWithdrawn(address indexed creator, uint256 amount);
    event TierCreated(uint256 indexed tierId, string name, uint256 price, uint256 duration);
    event VideoUploaded(string indexed videoCid, uint256 price, bool requiresPayment);
    
    constructor(
        address _creator,
        address _platformAddress,
        string memory _creatorName
    ) ERC721(string(abi.encodePacked(_creatorName, " Subscription")), "CSUB") Ownable(_creator) {
        platformAddress = _platformAddress;
        lastWithdrawalTime = block.timestamp;
    }
    
    /**
     * @dev Create a new subscription tier
     */
    function createTier(
        string memory _tierName,
        uint256 _price,
        uint256 _duration
    ) external onlyOwner {
        tierCount++;
        subscriptionTiers[tierCount] = SubscriptionTier({
            price: _price,
            duration: _duration,
            active: true,
            tierName: _tierName
        });
        
        emit TierCreated(tierCount, _tierName, _price, _duration);
    }
    
    /**
     * @dev Update subscription tier
     */
    function updateTier(
        uint256 _tierId,
        uint256 _price,
        uint256 _duration,
        bool _active
    ) external onlyOwner {
        require(_tierId > 0 && _tierId <= tierCount, "Invalid tier");
        SubscriptionTier storage tier = subscriptionTiers[_tierId];
        tier.price = _price;
        tier.duration = _duration;
        tier.active = _active;
    }
    
    /**
     * @dev Purchase subscription
     */
    function purchaseSubscription(uint256 _tierId) external payable nonReentrant {
        require(_tierId > 0 && _tierId <= tierCount, "Invalid tier");
        SubscriptionTier memory tier = subscriptionTiers[_tierId];
        require(tier.active, "Tier not active");
        require(msg.value >= tier.price, "Insufficient payment");
        
        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;
        
        // Calculate expiration
        uint256 expiration = block.timestamp + tier.duration;
        subscriptionExpiration[tokenId] = expiration;
        
        // Mint NFT
        _safeMint(msg.sender, tokenId);
        
        // Process payment
        _processPayment(msg.value);
        
        emit SubscriptionPurchased(msg.sender, tokenId, _tierId, expiration);
    }
    
    /**
     * @dev Check if user has active subscription
     */
    function hasActiveSubscription(address _user) public view returns (bool) {
        uint256 balance = balanceOf(_user);
        for (uint256 i = 0; i < balance; i++) {
            uint256 tokenId = tokenOfOwnerByIndex(_user, i);
            if (subscriptionExpiration[tokenId] > block.timestamp) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * @dev Upload video metadata
     */
    function uploadVideo(
        string memory _ipfsCid,
        uint256 _price,
        bool _requiresPayment
    ) external onlyOwner {
        videos[_ipfsCid] = Video({
            ipfsCid: _ipfsCid,
            price: _price,
            requiresPayment: _requiresPayment,
            views: 0,
            earnings: 0
        });
        
        emit VideoUploaded(_ipfsCid, _price, _requiresPayment);
    }
    
    /**
     * @dev Purchase video access (pay-per-view)
     */
    function purchaseVideoAccess(string memory _videoCid) external payable nonReentrant {
        Video storage video = videos[_videoCid];
        require(bytes(video.ipfsCid).length > 0, "Video not found");
        require(video.requiresPayment, "Video is free");
        require(msg.value >= video.price, "Insufficient payment");
        require(!hasAccess[msg.sender][_videoCid], "Already purchased");
        
        hasAccess[msg.sender][_videoCid] = true;
        video.views++;
        video.earnings += msg.value;
        
        _processPayment(msg.value);
        
        emit VideoAccessed(msg.sender, _videoCid, msg.value);
    }
    
    /**
     * @dev Check if user can access video
     */
    function canAccessVideo(address _user, string memory _videoCid) public view returns (bool) {
        Video memory video = videos[_videoCid];
        if (!video.requiresPayment) return true;
        if (hasAccess[_user][_videoCid]) return true;
        if (hasActiveSubscription(_user)) return true;
        return false;
    }
    
    /**
     * @dev Send tip to creator
     */
    function tip(string memory _message) external payable nonReentrant {
        require(msg.value > 0, "Tip must be greater than 0");
        
        _processPayment(msg.value);
        
        emit TipReceived(msg.sender, msg.value, _message);
    }
    
    /**
     * @dev Process payment and split with platform
     */
    function _processPayment(uint256 _amount) private {
        uint256 platformFee = (_amount * PLATFORM_FEE) / FEE_DENOMINATOR;
        uint256 creatorAmount = _amount - platformFee;
        
        totalEarnings += creatorAmount;
        withdrawableEarnings += creatorAmount;
        
        // Send platform fee
        (bool platformSuccess, ) = platformAddress.call{value: platformFee}("");
        require(platformSuccess, "Platform fee transfer failed");
    }
    
    /**
     * @dev Withdraw earnings (with 7-day delay for disputes)
     */
    function withdrawEarnings() external onlyOwner nonReentrant {
        require(block.timestamp >= lastWithdrawalTime + WITHDRAWAL_DELAY, "Withdrawal delay not met");
        require(withdrawableEarnings > 0, "No earnings to withdraw");
        
        uint256 amount = withdrawableEarnings;
        withdrawableEarnings = 0;
        lastWithdrawalTime = block.timestamp;
        
        (bool success, ) = owner().call{value: amount}("");
        require(success, "Withdrawal failed");
        
        emit EarningsWithdrawn(owner(), amount);
    }
    
    /**
     * @dev Override required for ERC721Enumerable
     */
    function tokenOfOwnerByIndex(address owner, uint256 index) public view returns (uint256) {
        require(index < balanceOf(owner), "Index out of bounds");
        uint256 currentIndex = 0;
        
        for (uint256 i = 1; i <= _tokenIdCounter; i++) {
            if (_ownerOf(i) == owner) {
                if (currentIndex == index) {
                    return i;
                }
                currentIndex++;
            }
        }
        
        revert("Token not found");
    }
    
    /**
     * @dev Get creator stats
     */
    function getCreatorStats() external view returns (
        uint256 _totalEarnings,
        uint256 _withdrawableEarnings,
        uint256 _totalSubscribers,
        uint256 _totalVideos
    ) {
        _totalEarnings = totalEarnings;
        _withdrawableEarnings = withdrawableEarnings;
        _totalSubscribers = _tokenIdCounter;
        // Videos count would need to be tracked separately
        _totalVideos = 0;
    }
}
