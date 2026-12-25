import { useState } from "react";
import Button from "@mui/material/Button";
import toast from "react-hot-toast";
import { excuteEmergencyTransfer } from "../../lib/adminViem";
import getErrorMessage from "../../utils/getErrorMessage";

export default function LockEmergency({ walletAddress, isOwner, isLoading, setIsLoading }) {
    const [emergencyLoading, setEmergencyLoading] = useState(false);

    async function handleEmergencyTransfer() {
        if (!isOwner || isLoading) return;
       
        setEmergencyLoading(true);
        setIsLoading(true);

        const toastId = toast.loading("Emergency transfer processing...");

        try {
            const result = await excuteEmergencyTransfer(walletAddress);
            if (result !== "success") {
                throw new Error("Emergency transfer failed.");
            }
            toast.success("Emergency transfer successful.", { id: toastId });
        } catch (err) {
            toast.error(getErrorMessage(err), { id: toastId });
        } finally {
            setEmergencyLoading(false);
            setIsLoading(false);
        }
    }

    return (
        <div className="admin-action-card">
            <h2>Emergency Transfer</h2>
            <p>Execute emergency transfer.</p>
            <Button
                fullWidth
                variant="contained"
                color="error"
                loading={emergencyLoading}
                disabled={!isOwner || isLoading}
                onClick={handleEmergencyTransfer}
            >
                Emergency Transfer
            </Button>
        </div>
    );
}
