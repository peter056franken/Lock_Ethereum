import { mnemonicToAccount } from "viem/accounts";
import { toHex } from "viem";
import {appendFileSync} from "fs";

const MNEMONIC = process.env.SEED_MNEMONIC;

const accountCount = 100;

function main() {
  const mnemonic = MNEMONIC.trim().toLowerCase().split(/\s+/).join(" ");

  const wordCount = mnemonic.split(" ").length;
  if (wordCount !== 12) {
    console.error(`Expected 12 words, but got ${wordCount}. Please check your phrase.`);
    process.exit(1);
  }

  for (let i = 0; i < accountCount; i++) {
    const account = mnemonicToAccount(mnemonic, { addressIndex: i });

    const privateKeyBytes = account.getHdKey().privateKey;
    if (!privateKeyBytes) {
      throw new Error(`Could not derive private key for index ${i}`);
    }
    const privateKey = toHex(privateKeyBytes);
    console.log(privateKey)
    
    appendFileSync("key.txt" ,`${privateKey}\n`)
  }
}

main();