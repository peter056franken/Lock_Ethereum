import {
    createPublicClient,
    createWalletClient,
    custom,
    http,
    formatEther,
    formatUnits,
    parseUnits,
    isAddress,
} from "viem";

import { sepolia } from "viem/chains";
import { tokenAbi } from "./tokenAbi";

export const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(import.meta.env.VITE_SEPOLIA_RPC_URL),
});

export async function getTokenBalance(address) {
    if (!isAddress(address)) {
        throw new Error("Invalid wallet address");
    }

    const balanceWei = await publicClient.getBalance({
        address,
    })

    return formatEther(balanceWei)
}
export const walletClient = createWalletClient({
    chain: sepolia,
    transport: custom(window.ethereum),
});
export async function getTokenInfo(walletAddress, tokenAddress) {
    if (!isAddress(walletAddress)) {
        throw new Error("invalid wallet address")
    }

    if (!isAddress(tokenAddress)) {
        throw new Error("Invalid token address")
    }

    const [balance, decimals, symbol, name] = await Promise.all([
        publicClient.readContract({
            address: tokenAddress,
            abi: tokenAbi,
            functionName: "balanceOf",
            args: [walletAddress],
        }),

        publicClient.readContract({
            address: tokenAddress,
            abi: tokenAbi,
            functionName: "decimals",
        }),

        publicClient.readContract({
            address: tokenAddress,
            abi: tokenAbi,
            functionName: "symbol",
        }),

        publicClient.readContract({
            address: tokenAddress,
            abi: tokenAbi,
            functionName: "name",
        }),
    ]);

    return {
        balance: formatUnits(balance, decimals),
        symbol,
        name,
        decimals,
    }
}

export async function transferToken(recipientAddress, amount, tokenAddress) {
    if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
    }

    if (!isAddress(recipientAddress)) {
        throw new Error("Invalid recipient address");
    }

    if (!isAddress(tokenAddress)) {
        throw new Error("Invalid token address");
    }

    if (!amount || !/^\d+(\.\d+)?$/.test(amount)) {
        throw new Error("Invalid token amount");
    }

    const walletClient = createWalletClient({
        chain: sepolia,
        transport: custom(window.ethereum),
    });

    const [account] = await walletClient.getAddresses();

    if (!account) {
        throw new Error("Wallet is not connected");
    }

    const decimals = await publicClient.readContract({
        address: tokenAddress,
        abi: tokenAbi,
        functionName: "decimals",
    });

    const parsedAmount = parseUnits(amount, decimals);

    const hash = await walletClient.writeContract({
        account,
        address: tokenAddress,
        abi: tokenAbi,
        functionName: "transfer",
        args: [recipientAddress, parsedAmount],
    });

    return hash;
}

export async function waitForTransaction(hash) {
    const receipt = await publicClient.waitForTransactionReceipt({
        hash,
    });

    return receipt;
}

export async function getAllTokenHistory(
    tokenAddress,
    fromBlock
) {
    if (!isAddress(tokenAddress)) {
        throw new Error("Invalid token address");
    }

    if (typeof fromBlock !== "bigint") {
        throw new Error("fromBlock must be a BigInt");
    }

    const decimals = await publicClient.readContract({
        address: tokenAddress,
        abi: tokenAbi,
        functionName: "decimals",
    });

    const transferEvent = tokenAbi.find(
        (item) =>
            item.type === "event" &&
            item.name === "Transfer"
    );

    if (!transferEvent) {
        throw new Error("Transfer event not found in ABI");
    }

    const logs = await publicClient.getLogs({
        address: tokenAddress,
        event: transferEvent,
        fromBlock,
        toBlock: "latest",
    });

    const history = logs.map((log) => {
        return {
            from: log.args.from,
            to: log.args.to,
            amount: formatUnits(
                log.args.value,
                decimals
            ),
            transactionHash: log.transactionHash,
            blockNumber: log.blockNumber,
            logIndex: log.logIndex,
        };
    });

    return history.sort((a, b) => {
        if (a.blockNumber > b.blockNumber) return -1;
        if (a.blockNumber < b.blockNumber) return 1;

        return Number(b.logIndex - a.logIndex);
    });
}
