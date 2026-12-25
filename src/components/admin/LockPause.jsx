import { useState, useEffect } from "react";
import { PauseCircle, PlayCircle } from "lucide-react";
import Button from "@mui/material/Button";
import toast from "react-hot-toast";
import { excuteSetPause, getPauseState } from "../../lib/adminViem";
import getErrorMessage from "../../utils/getErrorMessage";

export default function LockPause({ walletAddress, isOwner, isLoading, setIsLoading }) {
    const [paused, setPaused] = useState(null);
    const [pauseLoading, setPauseLoading] = useState(false);
    const [pauseError, setPauseError] = useState("");

    useEffect(() => {
        if (!walletAddress || !isOwner || isLoading) return;
        let stopped = false;
        let timer;
        async function loadPauseState() {
            try {
                const value = await getPauseState(walletAddress);
                if (!stopped) {
                    setPaused(value);
                    setPauseError("");
                }
            } catch (err) {
                if (!stopped) {
                    setPaused(null);
                    setPauseError(getErrorMessage(err));
                }
            } finally {
                if (!stopped) {
                    timer = setTimeout(loadPauseState, 15000);
                }
            }
        }
        loadPauseState();
        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [walletAddress, isOwner, isLoading]);

    async function handleSetPause() {
        if (!isOwner || isLoading || paused === null) return;
        const action = paused ? "Resume" : "Pause";

        setPauseLoading(true);
        setIsLoading(true);
        const toastId = toast.loading(action + " processing...");

        try {
            const result = await excuteSetPause(walletAddress);
            if (result !== "success") {
                throw new Error(action + " failed.");
            }
            setPaused(null);
            toast.success(action + " successful.", { id: toastId });
        } catch (err) {
            toast.error(getErrorMessage(err), { id: toastId });
        } finally {
            setPauseLoading(false);
            setIsLoading(false);
        }
    }

    return (
        <div className="admin-action-card">
            <div className={`admin-icon ${paused === false ? "active-icon" : "pause-icon"}`}>
                {paused === false ? <PlayCircle size={28} /> : <PauseCircle size={28} />}
            </div>
            <h2>Contract Status</h2>
            <span className={paused === true ? "paused-status" : paused === false ? "active-status" : ""}>
                {paused === null ? "Unknown" : paused ? "Paused" : "Active"}
            </span>
            <p>
                {paused === null
                    ? "Contract status unavailable."
                    : paused
                        ? "Contract operations are currently paused."
                        : "Contract operations are currently active."}
            </p>
            {pauseError && <p className="admin-error">{pauseError}</p>}
            <Button
                fullWidth
                variant="contained"
                color={paused ? "success" : "warning"}
                loading={pauseLoading}
                disabled={!isOwner || isLoading || paused === null}
                onClick={handleSetPause}
            >
                {paused === null ? "Checking Status..." : paused ? "Resume" : "Pause"}
            </Button>
        </div>
    );
}