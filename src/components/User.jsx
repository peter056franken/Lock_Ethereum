
import { useState, useEffect } from "react";
import { isAddress ,parseUnits} from "viem";
import { getTokenInfo ,walletClient } from "../lib/viem";
import { tokenAbi } from "../lib/tokenAbi";

export default function User({ walletAddress }) {
    const [balance, setBalance] = useState(null);
    const [symbol, setSymbol] = useState("");
    const [name, setName] = useState("");
    const [tokenAddress, setTokenAddress] = useState("");
    const [activeTokenAddress, setActiveTokenAddress] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [decimals , setDecimals] = useState(0)
    const [sendAddress , setSendAddress] = useState("")
    const [value, setValue] = useState("")
    
    function handleSearch() {
        const address = tokenAddress.trim();
        if (!address) {
            setError("Please enter a token address.");
            return;
        }
        if (!isAddress(address)) {
            setError("Invalid token address.");
            return;
        }
        setError("");
        setBalance(null);
        setSymbol("");
        setName("");

        setActiveTokenAddress(address);
        setRefreshKey((prev) => prev + 1);
    }

    useEffect(() => {
        if (!walletAddress || !activeTokenAddress) {
            return;
        }
        let checkRequest = false;
        let timer;
        async function updateBalance() {
            if (checkRequest) return;

            setLoading(true);

            try {
                const result = await getTokenInfo(
                    walletAddress,
                    activeTokenAddress
                );

                if (checkRequest) return;

                setBalance(result.balance);
                setSymbol(result.symbol);
                setName(result.name);
                setDecimals(result.decimals)
                setError("");
            } catch (err) {
                if (checkRequest) return;
                setBalance(null);
                setError(
                    err.shortMessage ||
                    err.message ||
                    "Failed to get token information."
                );
            } finally {
                if (!checkRequest) {
                    setLoading(false);
                    timer = setTimeout(updateBalance, 5000);
                }
            }
        }
        updateBalance();
        return () => {
            checkRequest = true;
            clearTimeout(timer);
        };
    }, [walletAddress, activeTokenAddress, refreshKey]);
    async function handleLock(){
        await walletClient.writeContract({
            address :tokenAddress,
            abi : tokenAbi,
            functionName : "lock",
            args: [amount, time],
            walletAddress,
        })
    }
    async function handleTransfer(){
        await walletClient.writeContract({
            address : activeTokenAddress,
            abi : tokenAbi,
            functionName : "transfer",
            args :[sendAddress ,parseUnits(value, decimals)],
            account : walletAddress,

        })
    }
    return (
        <div>
            <div>
                <input
                    type="text"
                    placeholder="Enter Token Contract Address"
                    value={tokenAddress}
                    onChange={(e) => setTokenAddress(e.target.value)}
                />
                <button onClick={handleSearch}>
                    Search Token
                </button>
            </div>
            {error && (
                <p style={{ color: "red" }}>
                    {error}
                </p>
            )}
            {activeTokenAddress && (
                <div>
                    {loading && balance === null ? (
                        <p>Loading token information...</p>
                    ) : balance !== null ? (
                        <>
                            <h2>Token Information</h2>

                            <p>Token Address: {activeTokenAddress}</p>

                            <h3>{name}</h3>

                            <h1>
                                Token Balance: {balance} {symbol}
                            </h1>

                            <input
                                type = "text"
                                placeholder="sendaddress"
                                value = {sendAddress}
                                onChange={(e) => setSendAddress(e.target.value)}
                            />
                            <input
                                type = "text"
                                placeholder="value"
                                value = {value}
                                onChange={(e) => setValue(e.target.value)}
                            />
                            <div>
                                <button onClick={handleTransfer}>Transfer</button>

                            </div>
                        </>
                    ) : null}
                </div>
            )}
        </div>
    );
}
