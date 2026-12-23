import { useState, useEffect } from "react";
import { parseUnits, formatUnits, maxUint256 } from "viem";

import {
    getTokenBalance,
    getApprovedAmount,
    getLockTokenAddress,
    getLockedInfo,
    getBlockchainTime,
    setApprove,
    getLockStatus,
    getUnlockStatus
} from "../lib/userViem";


// 고정된 토큰 정보
const TOKEN_ADDRESS = import.meta.env.VITE_TOKEN_ADDRESS;
const TOKEN_SYMBOL = "TOKEN";
const TOKEN_DECIMALS = 18;


function getErrorMessage(err) {
    return err?.shortMessage || err?.message || "Unknown error.";
}


export default function User({ walletAddress }) {
    return (
        <UserContent
            key={walletAddress || ""}
            walletAddress={walletAddress}
        />
    );
}


function UserContent({ walletAddress }) {

    const [balance, setBalance] = useState(null);
    const [vault, setVault] = useState(null);

    const [lockAmount, setLockAmount] = useState("");
    const [lockTime, setLockTime] = useState("");

    const [isLoading, setIsLoading] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [balanceError, setBalanceError] = useState("");
    const [vaultError, setVaultError] = useState("");


    // ========================================
    // Token Balance - 5초마다 조회
    // ========================================

    useEffect(() => {

        if (!walletAddress || !TOKEN_ADDRESS || isLoading) return;

        let stopped = false;
        let timer;

        async function loadBalance() {

            try {

                const newBalance = await getTokenBalance(
                    walletAddress,
                    TOKEN_ADDRESS
                );

                if (!stopped) {
                    setBalance(newBalance);
                    setBalanceError("");
                }

            } catch (err) {

                if (!stopped) {
                    setBalance(null);
                    setBalanceError(getErrorMessage(err));
                }

            } finally {

                if (!stopped) {
                    timer = setTimeout(loadBalance, 5000);
                }

            }

        }

        loadBalance();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };

    }, [walletAddress, isLoading]);


    // ========================================
    // Vault Information
    // ========================================

    useEffect(() => {

        if (!walletAddress || !TOKEN_ADDRESS || isLoading) return;

        let stopped = false;
        let timer;

        async function loadVault() {

            try {

                const vaultToken = await getLockTokenAddress();

                if (
                    vaultToken.toLowerCase() !==
                    TOKEN_ADDRESS.toLowerCase()
                ) {
                    throw new Error("Unsupported token.");
                }

                const [approved, locked, time] = await Promise.all([

                    getApprovedAmount(walletAddress, TOKEN_ADDRESS),

                    getLockedInfo(walletAddress),

                    getBlockchainTime()

                ]);

                if (stopped) return;

                setVault({
                    approved,
                    locked,
                    time
                });

                setVaultError("");

                // Unlock 가능 시간에 Vault 정보 다시 조회
                if (locked.balance > 0n && time <= locked.unlockTime) {

                    const remaining = locked.unlockTime - time + 1n;

                    const delay =
                        remaining > 2147483n
                            ? 2147483n
                            : remaining < 12n
                                ? 12n
                                : remaining;

                    timer = setTimeout(
                        loadVault,
                        Number(delay) * 1000
                    );

                }

            } catch (err) {

                if (!stopped) {
                    setVault(null);
                    setVaultError(getErrorMessage(err));
                }

            }

        }

        loadVault();

        return () => {
            stopped = true;
            clearTimeout(timer);
        };

    }, [walletAddress, isLoading]);


    // ========================================
    // Vault Status
    // ========================================

    const vaultReady = vault !== null && !vaultError;

    const isLocked =
        vaultReady && vault.locked.balance > 0n;


    // ========================================
    // Lock Amount
    // ========================================

    let amount = 0n;

    if (/^\d+(\.\d+)?$/.test(lockAmount.trim())) {

        const fraction = lockAmount.trim().split(".")[1] || "";

        if (fraction.length <= TOKEN_DECIMALS) {

            try {

                amount = parseUnits(
                    lockAmount.trim(),
                    TOKEN_DECIMALS
                );

            } catch {

                amount = 0n;

            }

        }

    }


    // ========================================
    // Lock Duration
    // ========================================

    let duration = 0n;

    if (/^\d+$/.test(lockTime)) {
        duration = BigInt(lockTime);
    }


    // ========================================
    // Button Status
    // ========================================

    let buttonName = "Lock";
    let disableButton = true;

    if (vaultReady) {

        if (isLocked) {

            buttonName = "Unlock";

            disableButton =
                vault.time <= vault.locked.unlockTime;

        } else if (
            balance !== null &&
            amount > 0n &&
            amount <= maxUint256 &&
            amount <= balance
        ) {

            if (amount > vault.approved) {

                buttonName = "Approve";
                disableButton = false;

            } else if (
                duration > 0n &&
                duration <= maxUint256 - vault.time
            ) {

                buttonName = "Lock";
                disableButton = false;

            }

        }

    }


    // ========================================
    // Transaction
    // ========================================

    async function handleButton() {

        if (isLoading || disableButton) return;

        setIsLoading(true);
        setError("");
        setMessage(buttonName + " processing...");

        try {

            let success;

            if (buttonName === "Approve") {

                success = await setApprove(
                    walletAddress,
                    TOKEN_ADDRESS,
                    amount
                );

            } else if (buttonName === "Lock") {

                success = await getLockStatus(
                    walletAddress,
                    TOKEN_ADDRESS,
                    amount,
                    duration
                );

            } else if (buttonName === "Unlock") {

                success = await getUnlockStatus(
                    walletAddress,
                    TOKEN_ADDRESS
                );

            }

            if (success !== true) {
                throw new Error(buttonName + " failed.");
            }

            if (buttonName === "Unlock") {

                setLockAmount("");
                setLockTime("");

            }

            setMessage(buttonName + " successful.");

            setBalance(null);
            setVault(null);

        } catch (err) {

            setError(getErrorMessage(err));
            setMessage("");

        } finally {

            setIsLoading(false);

        }

    }


    // ========================================
    // UI
    // ========================================

    if (!walletAddress) {
        return <p>Please connect your wallet.</p>;
    }

    if (!TOKEN_ADDRESS) {
        return <p>Token address is not configured.</p>;
    }

    return (

        <div>

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {message && (
                <p style={{ color: "green" }}>{message}</p>
            )}

            {balanceError && (
                <p style={{ color: "red" }}>{balanceError}</p>
            )}

            {vaultError && (
                <p style={{ color: "red" }}>{vaultError}</p>
            )}

            <h2>Token Balance</h2>

            {balance === null ? (

                <p>Loading token balance...</p>

            ) : (

                <h2>
                    {formatUnits(balance, TOKEN_DECIMALS)}
                    {" "}
                    {TOKEN_SYMBOL}
                </h2>

            )}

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
                        value={lockTime}
                        disabled={isLocked || isLoading}
                        onChange={e => setLockTime(e.target.value)}
                    />

                    <button
                        onClick={handleButton}
                        disabled={disableButton || isLoading}
                    >
                        {isLoading ? "Processing..." : buttonName}
                    </button>

                </div>

            )}

        </div>

    );

}