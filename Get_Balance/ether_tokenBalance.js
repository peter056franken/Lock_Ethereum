import { privateKeyToAccount } from "viem/accounts";
import { createPublicClient ,http, formatUnits ,erc20Abi } from "viem";
import { mainnet } from "viem/chains";
import {readFileSync} from "fs"

let privateKeys = readFileSync('key.txt').toString().split("\n")
const tokenAddress = process.env.TOKEN_ADDRESS
for (let i = 0; i < privateKeys.length ; i ++) {
    const privateKey = privateKeys[i]
    if (privateKey == "") {
        continue
    }

    const account = privateKeyToAccount(privateKey)
    const client = createPublicClient({
        chain: mainnet,
        transport : http(),
    })

    const [balance ,decimals] = await Promise.all ([
        client.readContract({
            address : tokenAddress,
            abi : erc20Abi,
            functionName : "balanceOf",
            args: [account.address],
        }),
        client.readContract({
            address : tokenAddress,
            abi : erc20Abi,
            functionName: "decimals",
        }),
    ])

    console.log(`${account.address}:${formatUnits(balance ,decimals)}`)
}