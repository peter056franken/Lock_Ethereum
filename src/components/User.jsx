import { useState, useEffect } from "react";
import { isAddress, parseUnits, formatUnits, maxUint256 } from "viem";
import { getTokenInfo, getTokenBalance, getApprovedAmount, getLockTokenAddress, getLockedInfo, getBlockchainTime, setApprove, getLockStatus, getUnlockStatus } from "../lib/userViem";

export default function User({ walletAddress }) {
    const [tokenAddress, setTokenAddress] = useState("");
    const [activeTokenAddress, setActiveTokenAddress] = useState("");
    const [tokenData, setTokenData] = useState(null);
    const [vaultData, setVaultData] = useState(null);
    const [lockAmount, setLockAmount] = useState("");
    const [lockTime, setLockTime] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [tokenResult, setTokenResult] = useState(null);

    const contextKey = walletAddress + ":" + activeTokenAddress + ":" + refreshKey;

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

        setActiveTokenAddress(tokenAddress.trim());
        setLockAmount("");
        setLockTime("");
        setMessage("");
        setError("");
        setRefreshKey(prev => prev + 1);
    }

    useEffect(() => {
        if (!walletAddress || !activeTokenAddress) return;
        let stopped = false;
        let timer;
        let info = null;
        let vaultToken = null;
        async function loadData() {
            try {
                if (info === null) {
                    info = await getTokenInfo(walletAddress, activeTokenAddress);
                }
                const balance = await getTokenBalance(walletAddress, activeTokenAddress);
                if (stopped) return;
                setTokenData({
                    key: contextKey,
                    info: info,
                    balance: balance
                });
            } catch (err) {
                if (stopped) return;
                setTokenData({
                    key: contextKey,
                    error: getErrorMessage(err)
                });
            }
            try {
                if (vaultToken === null) {
                    vaultToken = await getLockTokenAddress();
                }
                if (stopped) return;
                if (vaultToken.toLowerCase() === activeTokenAddress.toLowerCase()) {
                    const approved = await getApprovedAmount(walletAddress, activeTokenAddress);
                    const locked = await getLockedInfo(walletAddress);
                    const time = await getBlockchainTime();
                    if (stopped) return;
                    setVaultData({
                        key: contextKey,
                        supported: true,
                        approved: approved,
                        locked: locked,
                        time: time
                    });
                } else {
                    setVaultData({
                        key: contextKey,
                        supported: false
                    });
                }
            } catch (err) {
                if (stopped) return;
                setVaultData({
                    key: contextKey,
                    error: getErrorMessage(err)
                });
            }
            if (!stopped) {
                timer = setTimeout(loadData, 5000);
            }
        }

        loadData();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [walletAddress, activeTokenAddress, contextKey]);

    useEffect(() => {
        if (tokenResult === null) return;

        if (tokenResult.key === contextKey) {
            if (tokenResult.success) {
                setMessage(tokenResult.action + " successful.");
                if (tokenResult.action === "Unlock") {
                    setLockAmount("");
                    setLockTime("");
                }
                setRefreshKey(prev => prev + 1);
            } else {
                setError(tokenResult.error);
                setMessage("");
            }
        } else {
            setMessage("");
        }

        setTokenResult(null);
        setIsLoading(false);
    }, [tokenResult, contextKey]);

    const tokenReady = walletAddress && tokenData?.key === contextKey && !tokenData.error;
    const vaultReady = vaultData?.key === contextKey && vaultData.supported === true && !vaultData.error;

    let amount = 0n;

    if (tokenReady && /^\d+(\.\d+)?$/.test(lockAmount.trim())) {
        const fraction = lockAmount.trim().split(".")[1] || "";
        if (fraction.length <= tokenData.info.decimals) {
            try {
                amount = parseUnits(lockAmount.trim(), tokenData.info.decimals);
            } catch {
                amount = 0n;
            }
        }
    }

    const validAmount = amount > 0n && amount <= maxUint256;
    const insufficientBalance = tokenReady && validAmount && amount > tokenData.balance;
    const isLocked = vaultReady && vaultData.locked.balance > 0n;

    let validTime = false;

    if (vaultReady && /^\d+$/.test(lockTime)) {
        const time = BigInt(lockTime);
        if (time > 0n && time <= maxUint256 - vaultData.time) {
            validTime = true;
        }
    }

    let buttonName = "Lock";
    let disableButton = true;

    if (tokenReady && vaultReady) {
        if (isLocked) {
            buttonName = "Unlock";
            if (vaultData.time > vaultData.locked.unlockTime) {
                disableButton = false;
            }
        } else if (validAmount && !insufficientBalance) {
            if (amount > vaultData.approved) {
                buttonName = "Approve";
                disableButton = false;
            } else if (validTime) {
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
            let result = false;
            if (buttonName === "Approve") {
                result = await setApprove(walletAddress, activeTokenAddress, amount);
            } else if (buttonName === "Lock") {
                result = await getLockStatus(walletAddress, activeTokenAddress, amount, BigInt(lockTime));
            } else if (buttonName === "Unlock") {
                result = await getUnlockStatus(walletAddress, activeTokenAddress);
            }
            if (result !== true) {
                throw new Error(buttonName + " failed.");
            }
            setTokenResult({
                key: contextKey,
                action: buttonName,
                success: true
            });
        } catch (err) {
            setTokenResult({
                key: contextKey,
                success: false,
                error: getErrorMessage(err)
            });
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
            {walletAddress && activeTokenAddress && tokenData?.key !== contextKey && <p>Loading token information...</p>}
            {tokenData?.key === contextKey && tokenData.error && <p style={{ color: "red" }}>{tokenData.error}</p>}
            {tokenReady && (
                <div>
                    <h2>Token Information</h2>
                    <p>Token Address: {activeTokenAddress}</p>
                    <p>Token Name: {tokenData.info.name}</p>
                    <p>Symbol: {tokenData.info.symbol}</p>
                    <h2>Token Balance: {formatUnits(tokenData.balance, tokenData.info.decimals)} {tokenData.info.symbol}</h2>
                    {vaultData?.key !== contextKey && <p>Loading Vault information...</p>}
                    {vaultData?.key === contextKey && vaultData.error && <p style={{ color: "red" }}>{vaultData.error}</p>}
                    {vaultData?.key === contextKey && vaultData.supported === false && <p style={{ color: "red" }}>This token is not supported by Vault.</p>}
                    {vaultReady && (
                        <div>
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="Enter Lock Amount"
                                value={lockAmount}
                                disabled={isLocked || isLoading}
                                onChange={e => setLockAmount(e.target.value)}
                            />
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="Lock Time (seconds)"
                                value={lockTime} disabled={isLocked || isLoading}
                                onChange={e => setLockTime(e.target.value)}
                            />
                            <button onClick={handleButton} disabled={disableButton || isLoading}>
                                {isLoading ? "Processing..." : buttonName}
                            </button>

                            {!isLocked && lockAmount !== "" && !validAmount && <p style={{ color: "red" }}>Invalid token amount.</p>}
                            {!isLocked && insufficientBalance && <p style={{ color: "red" }}>Insufficient token balance.</p>}
                            {!isLocked && lockTime !== "" && !validTime && <p style={{ color: "red" }}>Invalid lock duration.</p>}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}