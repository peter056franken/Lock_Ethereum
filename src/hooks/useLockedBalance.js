import { useState, useEffect } from "react";
import { getTotalBalance } from "../lib/adminViem";
import getErrorMessage from "../utils/getErrorMessage";

export default function useLockedBalance (walletAddress, isLoading) {
    const [lockedBalance, setLockedBalance] = useState(null)
    const [lockedBalanceError, setLockedBalanceError] = useState("")

    useEffect(() => {
        if (!walletAddress  || isLoading) return 

        let checkState = false
        let timer

        async function loadBalance () {
            try {
                const value = await getTotalBalance(walletAddress)
                if(!checkState) {
                    setLockedBalance(value)
                    setLockedBalanceError("")
                }
            } catch (err) {
                if (!checkState) {
                    setLockedBalance(null)
                    setLockedBalanceError(getErrorMessage(err))
                }
            } finally {
                if (!checkState) {
                    timer = setTimeOut(lockedBalance, 15000)
                }
            }
        }

        loadBalance()
        return () => {
            checkState = true
            clearTimeout(timer)
        }
    }, [walletAddress, isLoading])

    return {lockedBalance, lockedBalanceError}
}