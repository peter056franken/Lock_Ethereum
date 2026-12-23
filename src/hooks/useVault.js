import { useState, useEffect } from "react";
import { parseUnits, maxUint256 } from "viem";
import toast from "react-hot-toast";
import {
    getApprovedAmount,
    getLockTokenAddress,
    getLockedInfo,
    getBlockchainTime,
    setApprove,
    getLockStatus,
    getUnlockStatus
} from "../lib/userViem";
import { TOKEN_ADDRESS, TOKEN_DECIMALS } from "../constants/token";
import getErrorMessage from "../utils/getErrorMessage";

export default function useVault(walletAddress) {
    const [vault, setVault] = useState(null);
    const [lockAmount, setLockAmount] = useState("");
    const [lockTime, setLockTime] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [vaultError, setVaultError] = useState("");

    useEffect(() => {
        if (!walletAddress || !TOKEN_ADDRESS || isLoading) return;
        let stopped = false;
        let timer;
        async function loadVault() {
            try {
                const vaultToken = await getLockTokenAddress();
                if (vaultToken.toLowerCase() !== TOKEN_ADDRESS.toLowerCase()) {
                    throw new Error("Unsupported token.");
                }
                const [approved, locked, time] = await Promise.all([
                    getApprovedAmount(walletAddress, TOKEN_ADDRESS),
                    getLockedInfo(walletAddress),
                    getBlockchainTime()
                ]);
                if (!stopped) {
                    setVault({ approved, locked, time });
                    setVaultError("");
                }
            } catch (err) {
                if (!stopped) {
                    setVault(null);
                    setVaultError(getErrorMessage(err));
                }
            } finally {
                if (!stopped) {
                    timer = setTimeout(loadVault, 5000);
                }
            }
        }
        loadVault();
        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [walletAddress, isLoading]);

    const isLocked = vault !== null && vault.locked.balance > 0n;
    let amount = 0n;
    let duration = 0n;

    if (/^\d+(\.\d+)?$/.test(lockAmount.trim())) {
        const fraction = lockAmount.trim().split(".")[1] || "";
        if (fraction.length <= TOKEN_DECIMALS) {
            try {
                amount = parseUnits(lockAmount.trim(), TOKEN_DECIMALS);
            } catch {
                amount = 0n;
            }
        }
    }
    if (/^\d+$/.test(lockTime)) {
        duration = BigInt(lockTime);
    }

    function getButton(balance) {
        if (!vault) {
            return { name: "Lock", disabled: true };
        }
        if (isLocked) {
            return {
                name: "Unlock",
                disabled: vault.time <= vault.locked.unlockTime
            };
        }
        if (balance === null || amount <= 0n || amount > maxUint256 || amount > balance) {
            return { name: "Lock", disabled: true };
        }
        if (amount > vault.approved) {
            return { name: "Approve", disabled: false };
        }
        return {
            name: "Lock",
            disabled: duration <= 0n || duration > maxUint256 - vault.time
        };
    }

    async function handleButton(balance) {
        const button = getButton(balance);
        if (isLoading || button.disabled) return;
        setIsLoading(true);
        const toastId = ""
        try {
            let success;
            if (button.name === "Approve") {
                success = await setApprove(walletAddress, TOKEN_ADDRESS, amount);
            } else if (button.name === "Lock") {
                success = await getLockStatus(walletAddress, TOKEN_ADDRESS, amount, duration);
            } else if (button.name === "Unlock") {
                success = await getUnlockStatus(walletAddress, TOKEN_ADDRESS);
            }
            if (success !== true) {
                throw new Error(button.name + " failed.");
            }
            if (button.name === "Unlock") {
                setLockAmount("");
                setLockTime("");
            }
            
            toast.success(button.name + " successful.", { id: toastId });
        } catch (err) {
            toast.error(getErrorMessage(err), { id: toastId });
        } finally {
            setIsLoading(false);
        }
    }

    return {
        vault,
        vaultError,
        lockAmount,
        setLockAmount,
        lockTime,
        setLockTime,
        isLocked,
        isLoading,
        getButton,
        handleButton
    };
}