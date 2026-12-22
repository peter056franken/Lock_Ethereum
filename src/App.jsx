
import User from "./components/User";
import Admin from "./components/Admin";

import {
    useAppKit,
    useAppKitAccount,
    useAppKitNetwork
} from "@reown/appkit/react";

function getNetworkName(chainId) {
    switch (Number(chainId)) {
        case 1:
            return "Ethereum Mainnet";
        case 11155111:
            return "Sepolia Testnet";
        case 80002:
            return "Polygon Amoy";
        default:
            return "Unknown Network";
    }
}
const adminAddress = import.meta.env.VITE_TOKEN_ADMIN_ADDRESS;

function App() {
    const { open } = useAppKit();
    const { address, isConnected } = useAppKitAccount();
    const { chainId, caipNetwork } = useAppKitNetwork();
    const isAdmin = address?.toLowerCase() === adminAddress?.toLowerCase();
    return (
        <div>
            <h1>My Crypto Wallet</h1>
            <button onClick={() => open()}>
                {isConnected ? "Wallet Connected" : "Connect Wallet"}
            </button>

            <h2>Network Information</h2>
            <p>
                Network: {
                    chainId
                        ? getNetworkName(chainId)
                        : "Loading..."
                }
            </p>

            {isConnected ? (
                <div>
                    <p>Wallet Address: {address}</p>
                    <p> Wallet Type: {isAdmin ? "Admin" : "User"}</p>

                    {isAdmin ? (
                        <Admin />
                    ) : (
                        <User walletAddress={address} />
                    )}
                </div>
            ) : (
                <div>
                    <p>Wallet Not Connected</p>
                    <p>Please connect your wallet.</p>
                </div>
            )}
        </div>
    );
}

export default App;
