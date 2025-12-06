// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title DAOModerator
 * @dev Community moderation system with token-based voting
 */
contract DAOModerator is Ownable {
    // Moderation token for voting
    ERC20 public moderationToken;
    
    // Content report structure
    struct Report {
        string videoCid;
        address reporter;
        string reason;
        uint256 timestamp;
        ReportStatus status;
        uint256 votesFor;
        uint256 votesAgainst;
        uint256 endTime;
        mapping(address => bool) hasVoted;
        mapping(address => uint256) voterStake;
    }
    
    enum ReportStatus {
        Pending,
        UnderReview,
        Approved,
        Rejected
    }
    
    // Reports
    mapping(uint256 => Report) public reports;
    uint256 public reportCount;
    
    // Flagged content
    mapping(string => bool) public isFlagged;
    mapping(string => bool) public isRemoved;
    
    // Voting parameters
    uint256 public constant VOTE_DURATION = 24 hours;
    uint256 public constant MIN_STAKE = 100 * 10**18; // 100 tokens
    uint256 public constant VOTER_REWARD = 10 * 10**18; // 10 tokens for accurate votes
    
    // Reputation system
    mapping(address => uint256) public reputation;
    mapping(address => uint256) public totalVotes;
    mapping(address => uint256) public accurateVotes;
    
    // Events
    event ReportSubmitted(uint256 indexed reportId, string indexed videoCid, address indexed reporter, string reason);
    event VoteCast(uint256 indexed reportId, address indexed voter, bool votedFor, uint256 stake);
    event ReportResolved(uint256 indexed reportId, string indexed videoCid, bool approved);
    event ContentFlagged(string indexed videoCid);
    event ContentRemoved(string indexed videoCid);
    event ReputationUpdated(address indexed moderator, uint256 newReputation);
    
    constructor(address _moderationToken) Ownable(msg.sender) {
        moderationToken = ERC20(_moderationToken);
    }
    
    /**
     * @dev Submit a content report
     */
    function submitReport(string memory _videoCid, string memory _reason) external returns (uint256) {
        require(!isRemoved[_videoCid], "Content already removed");
        
        reportCount++;
        Report storage report = reports[reportCount];
        report.videoCid = _videoCid;
        report.reporter = msg.sender;
        report.reason = _reason;
        report.timestamp = block.timestamp;
        report.status = ReportStatus.Pending;
        report.endTime = block.timestamp + VOTE_DURATION;
        
        // Auto-flag for review
        isFlagged[_videoCid] = true;
        
        emit ReportSubmitted(reportCount, _videoCid, msg.sender, _reason);
        emit ContentFlagged(_videoCid);
        
        return reportCount;
    }
    
    /**
     * @dev Vote on a report (requires staking tokens)
     */
    function vote(uint256 _reportId, bool _voteFor, uint256 _stakeAmount) external {
        require(_reportId > 0 && _reportId <= reportCount, "Invalid report");
        Report storage report = reports[_reportId];
        require(block.timestamp < report.endTime, "Voting ended");
        require(!report.hasVoted[msg.sender], "Already voted");
        require(_stakeAmount >= MIN_STAKE, "Insufficient stake");
        
        // Transfer stake
        require(
            moderationToken.transferFrom(msg.sender, address(this), _stakeAmount),
            "Stake transfer failed"
        );
        
        report.hasVoted[msg.sender] = true;
        report.voterStake[msg.sender] = _stakeAmount;
        
        if (_voteFor) {
            report.votesFor += _stakeAmount;
        } else {
            report.votesAgainst += _stakeAmount;
        }
        
        totalVotes[msg.sender]++;
        
        emit VoteCast(_reportId, msg.sender, _voteFor, _stakeAmount);
        
        // Auto-resolve if enough votes
        if (report.votesFor + report.votesAgainst >= 1000 * 10**18) {
            _resolveReport(_reportId);
        }
    }
    
    /**
     * @dev Resolve a report after voting period
     */
    function resolveReport(uint256 _reportId) external {
        require(_reportId > 0 && _reportId <= reportCount, "Invalid report");
        Report storage report = reports[_reportId];
        require(block.timestamp >= report.endTime, "Voting still active");
        require(report.status == ReportStatus.Pending || report.status == ReportStatus.UnderReview, "Already resolved");
        
        _resolveReport(_reportId);
    }
    
    /**
     * @dev Internal function to resolve report
     */
    function _resolveReport(uint256 _reportId) private {
        Report storage report = reports[_reportId];
        
        bool approved = report.votesFor > report.votesAgainst;
        
        if (approved) {
            report.status = ReportStatus.Approved;
            isRemoved[report.videoCid] = true;
            emit ContentRemoved(report.videoCid);
        } else {
            report.status = ReportStatus.Rejected;
            isFlagged[report.videoCid] = false;
        }
        
        emit ReportResolved(_reportId, report.videoCid, approved);
        
        // Reward accurate voters
        _distributeRewards(_reportId, approved);
    }
    
    /**
     * @dev Distribute rewards to accurate voters
     */
    function _distributeRewards(uint256 _reportId, bool _approved) private {
        Report storage report = reports[_reportId];
        
        // This would need to iterate through voters - simplified for gas efficiency
        // In production, voters would claim rewards individually
    }
    
    /**
     * @dev Claim voting rewards
     */
    function claimRewards(uint256 _reportId) external {
        Report storage report = reports[_reportId];
        require(report.status == ReportStatus.Approved || report.status == ReportStatus.Rejected, "Not resolved");
        require(report.hasVoted[msg.sender], "Did not vote");
        
        bool votedCorrectly = (report.status == ReportStatus.Approved && report.votesFor > report.votesAgainst) ||
                              (report.status == ReportStatus.Rejected && report.votesAgainst > report.votesFor);
        
        uint256 stake = report.voterStake[msg.sender];
        require(stake > 0, "Already claimed");
        
        report.voterStake[msg.sender] = 0;
        
        if (votedCorrectly) {
            // Return stake + reward
            uint256 reward = VOTER_REWARD;
            require(moderationToken.transfer(msg.sender, stake + reward), "Reward transfer failed");
            
            accurateVotes[msg.sender]++;
            reputation[msg.sender] += 10;
            
            emit ReputationUpdated(msg.sender, reputation[msg.sender]);
        } else {
            // Slash 10% of stake for inaccurate vote
            uint256 slashAmount = stake / 10;
            uint256 returnAmount = stake - slashAmount;
            require(moderationToken.transfer(msg.sender, returnAmount), "Return transfer failed");
            
            if (reputation[msg.sender] >= 5) {
                reputation[msg.sender] -= 5;
                emit ReputationUpdated(msg.sender, reputation[msg.sender]);
            }
        }
    }
    
    /**
     * @dev Check if content is accessible
     */
    function isContentAccessible(string memory _videoCid) external view returns (bool) {
        return !isRemoved[_videoCid];
    }
    
    /**
     * @dev Get report details
     */
    function getReport(uint256 _reportId) external view returns (
        string memory videoCid,
        address reporter,
        string memory reason,
        uint256 timestamp,
        ReportStatus status,
        uint256 votesFor,
        uint256 votesAgainst,
        uint256 endTime
    ) {
        Report storage report = reports[_reportId];
        return (
            report.videoCid,
            report.reporter,
            report.reason,
            report.timestamp,
            report.status,
            report.votesFor,
            report.votesAgainst,
            report.endTime
        );
    }
    
    /**
     * @dev Get moderator stats
     */
    function getModeratorStats(address _moderator) external view returns (
        uint256 _reputation,
        uint256 _totalVotes,
        uint256 _accurateVotes,
        uint256 _accuracy
    ) {
        _reputation = reputation[_moderator];
        _totalVotes = totalVotes[_moderator];
        _accurateVotes = accurateVotes[_moderator];
        _accuracy = _totalVotes > 0 ? (_accurateVotes * 100) / _totalVotes : 0;
    }
}
