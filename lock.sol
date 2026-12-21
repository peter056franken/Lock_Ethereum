// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract Vault is Ownable {
    // Tracks how much ETH each address has deposited
    IERC20 public token;

    struct lockedAccount{
        uint256 balance;
        uint256 lockedTime;
        uint256 duration;
    }

    address private store;

    mapping(address => uint256) private balances;
    mapping(address => lockedAccount) private locked;
    address[] private users;
    bool private isPause = false;

    
    event Lock(address indexed user, uint256 amount);

    constructor(address tokenAddress) Ownable(msg.sender){
        token = IERC20(tokenAddress);
        //store = address(0x47b959cAca6862Efc962629a1A6415Be8FD6570c);
    }

    modifier whenNotPause(){
        require(!isPause, "Contract is paused");
        _;
    }

    function lock(uint256 amount, uint256 duration) external whenNotPause {
        require(amount > 0, "Set some ETH");
        locked[msg.sender].balance += amount;
        locked[msg.sender].lockedTime = block.timestamp;
        locked[msg.sender].duration = duration;
        users.push(msg.sender);

        require(token.transferFrom(msg.sender, address(this), amount ), "Lock failed");
    }

    function unLock() external whenNotPause {
        require(locked[msg.sender].balance > 0, "Unknown user");
        require(block.timestamp - locked[msg.sender].lockedTime > locked[msg.sender].duration, "Still locked");
        require(token.transfer(msg.sender, locked[msg.sender].balance), "Transfer failed");
        for (uint256 i = 0; i < users.length; i++) {
            if (users[i] == msg.sender) {
                users[i] = users[users.length - 1];
                users.pop();
            }
        }
    }

    function lockAccount(address user) external whenNotPause view returns (lockedAccount memory){
        lockedAccount memory result = locked[user];
        return result;
    } 

    // function getAllLockList() external view returns (lockedAccount[] memory){
    //     lockedAccount[] memory result = new lockedAccount [](users.length);
    //     for (uint256 i = 0; i < users.length; i++){
    //         result[i] = locked[users[i]];
    //     }
    //     return result;
    // }

    function setPause() external onlyOwner{
        isPause = true;
    }

    function setResume() external onlyOwner{
        isPause = false;
    }
}