import { useState, useEffect } from "react";
import { getTokenBalance } from "../lib/userViem";
import { TOKEN_ADDRESS } from "../constants/token";
import getErrorMessage from "../utils/getErrorMessage";

export default function useTokenBalance(walletAddress, isLoading) {
    const [balance, setBalance] = useState(null);
    const [balanceError, setBalanceError] = useState("");

    useEffect(() => {
        if (!walletAddress || !TOKEN_ADDRESS || isLoading) return;
        let stopped = false;
        let timer;
        async function loadBalance() {
            try {
                const value = await getTokenBalance(walletAddress, TOKEN_ADDRESS);
                if (!stopped) {
                    setBalance(value);
                    setBalanceError("");
                }
            } catch (err) {
                if (!stopped) {
                    setBalance(null);
                    setBalanceError(getErrorMessage(err));
                }
            } finally {
                if (!stopped) {
                    timer = setTimeout(loadBalance, 15000);
                }
            }
        }
        loadBalance();
        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [walletAddress, isLoading]);

    return { balance, balanceError };
}

