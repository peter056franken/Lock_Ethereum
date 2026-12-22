import { useState, useEffect } from "react";
import { isAddress, parseUnits, formatUnits, maxUint256 } from "viem";
import { getTokenInfo, getTokenBalance, getApprovedAmount, getLockTokenAddress, getLockedInfo, getBlockchainTime, setApprove, getLockStatus, getUnlockStatus } from "../lib/userViem";

export default function User({ walletAddress }) {
    return <UserContent key={walletAddress || ""} walletAddress={walletAddress} />;
}

function UserContent({ walletAddress }) {
    const [tokenAddress, setTokenAddress] = useState("");
    const [search, setSearch] = useState(null);
    const [result, setResult] = useState(null);
    const [lockAmount, setLockAmount] = useState("");
    const [lockTime, setLockTime] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const address = search?.address || "";
    const data = result?.search === search ? result : null;

    function getErrorMessage(err) {
        return err.shortMessage || err.message || "Unknown error.";
    }

    function handleSearch() {
        if (isLoading) return;
        if (!walletAddress || !isAddress(walletAddress)) {
            setError("Please connect your wallet.");
            return;
        }
        if (!isAddress(tokenAddress.trim())) {
            setError("Invalid token address.");
            return;
        }

        setSearch({ address: tokenAddress.trim() });
        setResult(null);
        setLockAmount("");
        setLockTime("");
        setMessage("");
        setError("");
    }

    useEffect(() => {
        if (!walletAddress || !address || isLoading) return;

        let stopped = false;
        let timer;
        let info = null;
        let vaultToken = null;

        async function loadData() {
            const newData = { search: search };

            try {
                if (info === null) {
                    info = await getTokenInfo(walletAddress, address);
                }

                newData.balance = await getTokenBalance(walletAddress, address);
                newData.info = info;

                if (stopped) return;

                try {
                    if (vaultToken === null) {
                        vaultToken = await getLockTokenAddress();
                    }

                    newData.supported = vaultToken.toLowerCase() === address.toLowerCase();

                    if (newData.supported) {
                        newData.approved = await getApprovedAmount(walletAddress, address);
                        newData.locked = await getLockedInfo(walletAddress);
                        newData.time = await getBlockchainTime();
                    }
                } catch (err) {
                    newData.vaultError = getErrorMessage(err);
                }
            } catch (err) {
                newData.error = getErrorMessage(err);
            }

            if (!stopped) {
                setResult(newData);
                timer = setTimeout(loadData, 5000);
            }
        }

        loadData();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [walletAddress, address, search, isLoading]);

    const vaultReady = data?.supported === true && !data.vaultError && data.locked != null && data.approved != null && data.time != null;
    const isLocked = vaultReady && data.locked.balance > 0n;

    let amount = 0n;

    if (data?.info && /^\d+(\.\d+)?$/.test(lockAmount.trim())) {
        const fraction = lockAmount.trim().split(".")[1] || "";

        if (fraction.length <= data.info.decimals) {
            try {
                amount = parseUnits(lockAmount.trim(), data.info.decimals);
            } catch {
                amount = 0n;
            }
        }
    }

    let duration = 0n;

    if (/^\d+$/.test(lockTime)) {
        duration = BigInt(lockTime);
    }

    let buttonName = "Lock";
    let disableButton = true;

    if (data?.info && vaultReady) {
        if (isLocked) {
            buttonName = "Unlock";
            disableButton = data.time <= data.locked.unlockTime;
        } else if (amount > 0n && amount <= maxUint256 && amount <= data.balance) {
            if (amount > data.approved) {
                buttonName = "Approve";
                disableButton = false;
            } else if (duration > 0n && duration <= maxUint256 - data.time) {
                disableButton = false;
            }
        }
    }

    async function handleButton() {
        if (isLoading || disableButton) return;

        setIsLoading(true);
        setError("");
        setMessage(buttonName + " processing...");

        try {
            let success;

            if (buttonName === "Approve") {
                success = await setApprove(walletAddress, address, amount);
            } else if (buttonName === "Lock") {
                success = await getLockStatus(walletAddress, address, amount, duration);
            } else if (buttonName === "Unlock") {
                success = await getUnlockStatus(walletAddress, address);
            }

            if (success !== true) {
                throw new Error(buttonName + " failed.");
            }

            if (buttonName === "Unlock") {
                setLockAmount("");
                setLockTime("");
            }

            setMessage(buttonName + " successful.");
            setResult(null);
        } catch (err) {
            setError(getErrorMessage(err));
            setMessage("");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>
            <div>
                <input type="text" placeholder="Enter Token Contract Address" value={tokenAddress} disabled={isLoading} onChange={e => setTokenAddress(e.target.value)} />
                <button onClick={handleSearch} disabled={isLoading || !walletAddress}>Search Token</button>
            </div>
            {error && <p style={{ color: "red" }}>{error}</p>}
            {message && <p style={{ color: "green" }}>{message}</p>}
            {address && !data && <p>Loading token information...</p>}
            {data?.error && <p style={{ color: "red" }}>{data.error}</p>}
            {data?.info && (
                <div>
                    <h2>Token Information</h2>
                    <p>Token Address: {address}</p>
                    <p>Token Name: {data.info.name}</p>
                    <p>Symbol: {data.info.symbol}</p>
                    <h2>Token Balance: {formatUnits(data.balance, data.info.decimals)} {data.info.symbol}</h2>
                    {data.vaultError && <p style={{ color: "red" }}>{data.vaultError}</p>}
                    {data.supported === false && <p style={{ color: "red" }}>This token is not supported by Vault.</p>}
                    {vaultReady && (
                        <div>
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="Enter Lock Amount"
                                value={lockAmount} disabled={isLocked || isLoading}
                                onChange={e => setLockAmount(e.target.value)}
                            />
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="Lock Time (seconds)"
                                value={lockTime}
                                disabled={isLocked || isLoading}
                                onChange={e => setLockTime(e.target.value)}
                            />
                            <button onClick={handleButton} disabled={disableButton || isLoading}>
                                {isLoading ? "Processing..." : buttonName}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}