import { privateKeyToAccount } from "viem/accounts";
import { readFileSync } from "fs";
import { createPublicClient, http ,formatEther} from "viem";
import { mainnet } from "viem/chains";

let privateKeys = readFileSync('key.txt').toString().split("\n")

for (let i = 0; i < privateKeys.length ; i ++ ) {
    const privateKey = privateKeys[i].trim()
    if (privateKey == "") {
        continue
    }
    const account = privateKeyToAccount(privateKey)
    const client = createPublicClient({
        chain : mainnet,
        transport : http(),
    })

    const balanceWei = await client.getBalance({address: account.address})
    const balance = formatEther(balanceWei)
    console.log(`${account.address}: ${balance}`)
}