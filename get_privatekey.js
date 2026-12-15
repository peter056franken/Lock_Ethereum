// get-private-key.js
// Derives Ethereum private keys from a 12-word (BIP-39) seed phrase,
// using the same derivation path MetaMask uses: m/44'/60'/0'/0/n
//
// Setup:   npm install ethers@6
// Run:     node get-private-key.js
//
// SECURITY: Run this on a trusted computer, ideally offline.
// Delete your seed phrase from this file when you are done.

import { HDNodeWallet, Mnemonic } from "ethers";

// 1) Put your 12 words here, separated by single spaces.
const SEED_PHRASE = "";
 
// 2) How many MetaMask accounts to show (Account 1, Account 2, ...).
const ACCOUNT_COUNT = 3;

function main() {
  const phrase = SEED_PHRASE.trim().toLowerCase().split(/\s+/).join(" ");

  // Checks the words against the BIP-39 word list and the checksum.
  if (!Mnemonic.isValidMnemonic(phrase)) {
    console.error("Invalid seed phrase. Check the spelling and order of your words.");
    process.exit(1);
  }

  const mnemonic = Mnemonic.fromPhrase(phrase); // MetaMask uses no extra passphrase

  for (let i = 0; i < ACCOUNT_COUNT; i++) {
    const path = `m/44'/60'/0'/0/${i}`;
    const wallet = HDNodeWallet.fromMnemonic(mnemonic, path);

    console.log(`Account ${i + 1}`);
    console.log(`  Path:        ${path}`);
    console.log(`  Address:     ${wallet.address}`);
    console.log(`  Private key: ${wallet.privateKey}`);
    console.log();
  }
} 

main();