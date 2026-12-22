
import { createWalletClient ,custom  } from "viem";
import { publicClient } from "./userViem";
import { lockAbi } from "./tokenAbi";
import { sepolia } from "viem/chains";


const adminWalletAddress = import.meta.env.VITE_TOKEN_ADMIN_ADDRESS
const tokenAddress = import.meta.env.VITE_TOKEN_CONTRACT_ADDRESS

const walletClient = createWalletClient({
    account : adminWalletAddress,
    chain: sepolia,
    transport: custom(window.ethereum)
});
export async function excuteEmergencyTransfer () {
    const hash = await walletClient.writeContract({
        account : adminWalletAddress,
        address : tokenAddress,
        abi : lockAbi,
        functionName : "emergencyTransfer",
    })

    const receipt = await publicClient.waitForTransactionReceipt({hash})

    return receipt.status
}

export async function excuteSetPause () {
    const hash = await walletClient.writeContract({
        account : adminWalletAddress,
        address: tokenAddress,
        abi : lockAbi,
        functionName : "setPause"
    })

    const receipt = await publicClient.waitForTransactionReceipt({hash})

    return receipt.status
}
