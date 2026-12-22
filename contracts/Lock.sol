// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Lock is Ownable {
    // Tracks how much ETH each address has deposited
    IERC20 public token;

    struct lockedAccount{
        uint256 balance;
        uint256 lockedTime;
        uint256 duration;
    }

    mapping(address => lockedAccount) private locked;
    bool private isPause = false;
    uint256 private totalLockedBalance;

    
    event Locked(address indexed user, uint256 amount);
    event UnLocked(address indexed user, uint256 amount);

    constructor(address tokenAddress) Ownable(msg.sender){
        token = IERC20(tokenAddress);
    }

    modifier whenNotPause(){
        require(!isPause, "Contract is paused");
        _;
    }

    function lock(uint256 amount, uint256 duration) external whenNotPause {
        require(amount > 0, "Invalid amount of token");
        require(locked[msg.sender].balance == 0, "Already have locked token");
        locked[msg.sender].balance = amount;
        locked[msg.sender].lockedTime = block.timestamp;
        locked[msg.sender].duration = duration;

        require(token.transferFrom(msg.sender, address(this), amount ), "Lock failed");
        totalLockedBalance += amount;

        emit Locked(msg.sender, amount);
    }

    function unLock() external whenNotPause {
        require(locked[msg.sender].balance > 0, "Nothing locked");
        require(block.timestamp - locked[msg.sender].lockedTime > locked[msg.sender].duration, "Still locked");
        require(token.transfer(msg.sender, locked[msg.sender].balance), "Transfer failed");
        totalLockedBalance -= locked[msg.sender].balance;
        delete locked[msg.sender];

        emit UnLocked(msg.sender, amount);
    }

    function lockAccount(address user) external view returns (lockedAccount memory){
        lockedAccount memory result = locked[user];
        return result;
    } 

    function setPause() external onlyOwner{
        isPause = !isPause;
    }

    function pauseState() external onlyOwner view returns (bool) {
        return isPause;
    }

    function emergencyTransfer() external onlyOwner {
        require(token.transfer(msg.sender, token.balanceOf(address(this))), "Transfer failed");
    }

    function totalBalance() external onlyOwner view returns (uint256) {
        return totalLockedBalance;
    }
}
