import { useState, useEffect } from "react";
import { formatUnits } from "viem";
import { Lock, ShieldCheck, Activity } from "lucide-react";
import { TOKEN_SYMBOL, TOKEN_DECIMALS } from "../../constants/token";
import StatCard from "../common/StatCard";

export default function LockInfo({ vault }) {
    const [now, setNow] = useState(Math.floor(Date.now() / 1000));
    const isLocked = vault.locked.balance > 0n;
    const remaining = Math.max(0, Number(vault.locked.unlockTime) - now);

    useEffect(() => {
        if (!isLocked) return;
        setNow(Math.floor(Date.now() / 1000));
        const timer = setInterval(() => {
            setNow(Math.floor(Date.now() / 1000));
        }, 1000);
        return () => clearInterval(timer);
    }, [isLocked]);

    const days = Math.floor(remaining / 86400);
    const hours = Math.floor(remaining % 86400 / 3600);
    const minutes = Math.floor(remaining % 3600 / 60);
    const seconds = remaining % 60;
    let description = "Token Vault";

    if (isLocked) {
        if (vault.time > vault.locked.unlockTime) {
            description = "Ready to unlock";
        } else if (remaining === 0) {
            description = "Waiting for block confirmation";
        } else {
            description = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        }
    }

    return (
        <>
            <StatCard
                title="Locked Balance"
                value={formatUnits(vault.locked.balance, TOKEN_DECIMALS)}
                description={TOKEN_SYMBOL}
                icon={<Lock />}
            />
            <StatCard
                title="Approved Amount"
                value={formatUnits(vault.approved, TOKEN_DECIMALS)}
                description={TOKEN_SYMBOL}
                icon={<ShieldCheck />}
            />
            <StatCard
                title="Lock Status"
                value={isLocked ? "Locked" : "Unlocked"}
                description={description}
                icon={<Activity />}
            />
        </>
    );
}