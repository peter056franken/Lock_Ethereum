import { createPublicClient, createWalletClient, custom, http, fallback, isAddress, getAddress } from "viem";
import { sepolia } from "viem/chains";
import { tokenAbi, lockAbi } from "./tokenAbi";

export const lockContractAddress = import.meta.env.VITE_LOCK_CONTRACT_ADDRESS;

export const publicClient = createPublicClient({
    chain: sepolia,
    transport: fallback([
        http(import.meta.env.VITE_SEPOLIA_RPC_URL , { timeout: 20000, retryCount: 1 }),
        http("https://rpc.sepolia.org", { timeout: 20000, retryCount: 1 })
    ])
});

function checkAddress(address) {
    return getAddress(address);
}

async function getWalletClient(walletAddress) {
    const account = checkAddress(walletAddress);
    const walletClient = createWalletClient({
        account,
        chain: sepolia,
        transport: custom(window.ethereum)
    });

    const chainId = await walletClient.getChainId();
    if (chainId !== sepolia.id) throw new Error("Please switch your wallet to Sepolia.");
    const accounts = await walletClient.getAddresses();
    const connected = accounts.some(address => address.toLowerCase() === account.toLowerCase());
    if (!connected) throw new Error("Wallet account is not connected.");
    return walletClient;
}

export async function getLockTokenAddress() {
    const address = checkAddress(lockContractAddress);
    return await publicClient.readContract({ 
        address, 
        abi: lockAbi, 
        functionName: "token" 
    });
}
export async function getTokenInfo(walletAddress, tokenAddress) {
    checkAddress(walletAddress, "Wallet Address");
    const address = checkAddress(tokenAddress, "Token Address");

    const [name, symbol, decimals] = await Promise.all([
        publicClient.readContract({ 
            address, 
            abi: tokenAbi, 
            functionName: "name" 
        }),
        publicClient.readContract({ 
            address, 
            abi: tokenAbi, 
            functionName: "symbol" 
        }),
        publicClient.readContract({ 
            address, 
            abi: tokenAbi, 
            functionName: "decimals" })
    ]);

    return { name, symbol, decimals: Number(decimals) };
}

export async function getTokenBalance(walletAddress, tokenAddress) {
    const owner = checkAddress(walletAddress);
    const address = checkAddress(tokenAddress);
    return await publicClient.readContract({ 
        address, 
        abi: tokenAbi, 
        functionName: "balanceOf", 
        args: [owner] 
    });
}

export async function getApprovedAmount(walletAddress, tokenAddress) {
    const owner = checkAddress(walletAddress);
    const address = checkAddress(tokenAddress);
    const spender = checkAddress(lockContractAddress);
    return await publicClient.readContract({ 
        address, 
        abi: tokenAbi, 
        functionName: "allowance", 
        args: [owner, spender] 
    });
}

export async function getLockedInfo(walletAddress) {
    const account = checkAddress(walletAddress);
    const address = checkAddress(lockContractAddress);
    const result = await publicClient.readContract({ 
        address, 
        abi: lockAbi, 
        functionName: "lockAccount", 
        args: [account] 
    });

    return {
        balance: result.balance,
        lockedTime: result.lockedTime,
        duration: result.duration,
        unlockTime: result.lockedTime + result.duration,
        isLocked: result.balance > 0n
    };
}
export async function getBlockchainTime() {
    const block = await publicClient.getBlock({ blockTag: "latest" });
    return block.timestamp;
}
async function waitForTransaction(hash) {
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error("Transaction execution failed.");
    return true;
}

export async function setApprove(walletAddress, tokenAddress, amount) {
    const account = checkAddress(walletAddress);
    const address = checkAddress(tokenAddress);
    const spender = checkAddress(lockContractAddress);

    if (typeof amount !== "bigint" || amount <= 0n) throw new Error("Invalid approve amount.");

    const walletClient = await getWalletClient(account);
    const { request, result } = await publicClient.simulateContract({
        account, 
        address, 
        abi: tokenAbi, 
        functionName: "approve", 
        args: [spender, amount]
    });

    if (result !== true) throw new Error("Approve simulation failed.");

    const hash = await walletClient.writeContract(request);
    await waitForTransaction(hash);

    const allowance = await getApprovedAmount(account, tokenAddress);
    if (allowance < amount) throw new Error("Approved allowance is insufficient.");
    return true;
}

export async function getLockStatus(walletAddress, tokenAddress, amount, duration) {
    const account = checkAddress(walletAddress, "Wallet Address");
    const address = checkAddress(lockContractAddress, "Vault Contract Address");

    if (typeof amount !== "bigint" || amount <= 0n) throw new Error("Invalid lock amount.");
    if (typeof duration !== "bigint" || duration <= 0n) throw new Error("Invalid lock duration.");

    const lockInfo = await getLockedInfo(account);
    if (lockInfo.balance > 0n) throw new Error("Already have locked token.");

    const [balance, allowance] = await Promise.all([
        getTokenBalance(account, tokenAddress),
        getApprovedAmount(account, tokenAddress)
    ]);

    if (balance < amount) throw new Error("Insufficient token balance.");
    if (allowance < amount) throw new Error("Insufficient allowance.");

    const walletClient = await getWalletClient(account);
    const { request } = await publicClient.simulateContract({
        account, address, abi: lockAbi, functionName: "lock", args: [amount, duration]
    });

    const hash = await walletClient.writeContract(request);
    return await waitForTransaction(hash);
}

export async function getUnlockStatus(walletAddress, tokenAddress) {
    const account = checkAddress(walletAddress);
    const address = checkAddress(lockContractAddress);


    const [lockInfo, currentTime] = await Promise.all([
        getLockedInfo(account),
        getBlockchainTime()
    ]);

    if (lockInfo.balance === 0n) throw new Error("Nothing locked.");
    if (currentTime <= lockInfo.unlockTime) throw new Error("Still locked.");

    const walletClient = await getWalletClient(account);
    const { request } = await publicClient.simulateContract({
        account, address, abi: lockAbi, functionName: "unLock"
    });

    const hash = await walletClient.writeContract(request);
    return await waitForTransaction(hash);
}