
import { useState } from "react";
import {
    excuteEmergencyTransfer,
    excuteSetPause
} from "../lib/adminViem";

export default function Admin() {
    const [message, setMessage] = useState("");
    const [pauseLoading, setPauseLoading] = useState(false);
    const [emergencyLoading, setEmergencyLoading] = useState(false)

    async function handleSetPause() {
        try {
            setPauseLoading(true);
            const result = await excuteSetPause();
            if (result === "success") {
                setMessage("All Pause Transaction Successfully!");
            } else {
                setMessage("Pause Failed!");
            }
        } finally {
            setPauseLoading(false);
        }
    }

    async function handleEmergencyTransfer() {
        try {
            setEmergencyLoading(true);
            const result = await excuteEmergencyTransfer();
            if (result === "success") {
                setMessage("Emergency Transfer Successfully!");
            } else {
                setMessage("Emergency Transfer Failed!");
            }

        } finally {
            setEmergencyLoading(false);
        }
    }

    return (
        <div>
            <button onClick={handleSetPause} disabled={pauseLoading} >
                {pauseLoading ? "Loading..." : "All Pause"}
            </button>

            <button onClick={handleEmergencyTransfer} disabled={emergencyLoading} >
                {emergencyLoading ? "Loading..." : "Emergency Transfer"}
            </button>
            <p>{message}</p>
        </div>
    );
}
