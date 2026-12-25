import { useState, useEffect } from "react";
import { getOwner } from "../lib/adminViem";
import useLockedBalance from "../hooks/useLockedBalance";
import TotalBalance from "../components/admin/TotalBalance";
import LockPause from "../components/admin/LockPause";
import LockEmergency from "../components/admin/LockEmergency";
import getErrorMessage from "../utils/getErrorMessage";
import "../styles/admin.css";

export default function Admin({ walletAddress }) {
    return <AdminContent key={walletAddress || ""} walletAddress={walletAddress} />;
}

function AdminContent({ walletAddress }) {
    const [owner, setOwner] = useState(null);
    const [ownerError, setOwnerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { lockedBalance, lockedBalanceError } = useLockedBalance(walletAddress, isLoading);
    const isOwner = !!walletAddress && !!owner && walletAddress.toLowerCase() === owner.toLowerCase();

    useEffect(() => {
        if (!walletAddress) return;
        let stopped = false;
        async function loadOwner() {
            try {
                const value = await getOwner();
                if (!stopped) setOwner(value);
            } catch (err) {
                if (!stopped) setOwnerError(getErrorMessage(err));
            }
        }
        loadOwner();
        return () => {
            stopped = true;
        };
    }, [walletAddress]);

    if (!walletAddress) return <p>Please connect your wallet.</p>;
    return (
        <div className="admin-page">
            {ownerError && <p className="admin-error">{ownerError}</p>}
            {lockedBalanceError && <p className="admin-error">{lockedBalanceError}</p>}
            <TotalBalance totalBalance={lockedBalance} />
            <div className="admin-actions">
                <LockPause
                    walletAddress={walletAddress}
                    isOwner={isOwner}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                />
                <LockEmergency
                    walletAddress={walletAddress}
                    isOwner={isOwner}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                />
            </div>
        </div>
    );
}