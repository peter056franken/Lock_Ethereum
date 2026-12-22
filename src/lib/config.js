
import { createAppKit } from "@reown/appkit/react";

import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";

import { sepolia } from "@reown/appkit/networks";


const projectId = import.meta.env.VITE_REOWN_PROJECT_ID;

if (!projectId) {
    throw new Error("Reown Project ID is missing!");
}


// Supported networks
export const networks = [sepolia];


// Create Wagmi Adapter
export const wagmiAdapter = new WagmiAdapter({
    networks,
    projectId,
});


// App information
const metadata = {
    name: "My Crypto Wallet",
    description: "My Web3 Token Application",
    url: window.location.origin,
    icons: [],
};


// Initialize AppKit
createAppKit({
    adapters: [wagmiAdapter],

    networks,

    defaultNetwork: sepolia,

    projectId,

    metadata,

    features: {
        analytics: true,
    },
});

