
import { createWalletClient ,custom  } from "viem";
import { publicClient } from "./userViem";
import { lockAbi } from "./tokenAbi";
import { sepolia } from "viem/chains";

export const lockContractAddress = import.meta.env.VITE_LOCK_CONTRACT_ADDRESS;

export async function getOwner() {
    const owner = await publicClient.readContract ({
        address : lockContractAddress,
        abi : lockAbi,
        functionName : "owner"
    })

    return owner
}

export async function getTotalBalance(walletAddress) {
    const totalBalance = await publicClient.readContract({
        address : lockContractAddress,
        account : walletAddress,
        abi : lockAbi,
        functionName : "totalBalance"
    })

    return totalBalance
}

export async function excuteEmergencyTransfer (walletAddress) {
    const walletClient = createWalletClient({
        account : walletAddress,
        chain : sepolia,
        transport : custom(window.ethereum)
    })

    const hash = await walletClient.writeContract({
        account : walletAddress,
        address : lockContractAddress,
        abi : lockAbi,
        functionName : "emergencyTransfer",
    })

    const receipt = await publicClient.waitForTransactionReceipt({hash})

    return receipt.status
}

export async function excuteSetPause (walletAddress) {
    const walletClient = createWalletClient({
        account : walletAddress,
        chain : sepolia,
        transport : custom(window.ethereum)
    })
    const hash = await walletClient.writeContract({
        account : walletAddress,
        address: lockContractAddress,
        abi : lockAbi,
        functionName : "setPause"
    })

    const receipt = await publicClient.waitForTransactionReceipt({hash})

    return receipt.status
}

export async function getPauseState (walletAddress) {
    const walletClient = createWalletClient({
        account : walletAddress,
        chain : sepolia,
        transport : custom(window.ethereum)
    })

    const status = await walletClient.writeContract({
        account : walletAddress,
        address : lockContractAddress,
        abi : lockAbi,
        functionName: "pauseState"
    })

    return status
}