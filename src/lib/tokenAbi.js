import { parseAbi } from "viem";


// ========================================
// ERC20 Token ABI
// ========================================

export const tokenAbi = parseAbi([

    "function name() view returns (string)",

    "function symbol() view returns (string)",

    "function decimals() view returns (uint8)",

    "function totalSupply() view returns (uint256)",

    "function balanceOf(address owner) view returns (uint256)",

    "function allowance(address owner, address spender) view returns (uint256)",

    "function approve(address spender, uint256 amount) returns (bool)",

    "function transfer(address to, uint256 amount) returns (bool)",

    "function transferFrom(address from, address to, uint256 amount) returns (bool)"

]);


// ========================================
// Vault Contract ABI
// ========================================

export const lockAbi = parseAbi([

    "struct LockedAccount { uint256 balance; uint256 lockedTime; uint256 duration; }",

    "function token() view returns (address)",

    "function lock(uint256 amount, uint256 duration)",

    "function unLock()",

    "function lockAccount(address user) view returns (LockedAccount)",

    "function setPause()",

    "function pauseState() view returns (bool)",

    "function emergencyTransfer()",

    "function totalBalance() view returns (uint256)",

    "function owner() view returns (address)",

    "event Lock(address indexed user, uint256 amount)"

]);