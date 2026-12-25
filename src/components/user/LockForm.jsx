import { formatUnits } from "viem";
import { Lock } from "lucide-react";
import { TOKEN_SYMBOL, TOKEN_DECIMALS } from "../../constants/token";
import Button from "@mui/material/Button";

export default function LockForm({ balance, vault }) {
    const button = vault.getButton(balance);

    return (
        <div className="lock-form">
            <div className="lock-header">
                <Lock size={24} />
                <h2>Token Vault</h2>
            </div>
            <p className="lock-description">
                Lock your tokens for a specified period.
            </p>
            <div className="input-label">
                <label>Lock Amount</label>
                <span>
                    Balance: {balance === null ? "--" : formatUnits(balance, TOKEN_DECIMALS)}
                </span>
            </div>
            <div className="input-box">
                <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={vault.lockAmount}
                    disabled={vault.isLocked || vault.isLoading}
                    onChange={e => vault.setLockAmount(e.target.value)}
                />
                <span>{TOKEN_SYMBOL}</span>
                <button
                    className="max-button"
                    disabled={balance === null || vault.isLocked || vault.isLoading}
                    onClick={() => vault.setLockAmount(formatUnits(balance, TOKEN_DECIMALS))}
                >
                    MAX
                </button>
            </div>
            <label>Lock Duration</label>
            <div className="input-box">
                <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter duration"
                    value={vault.lockTime}
                    disabled={vault.isLocked || vault.isLoading}
                    onChange={e => vault.setLockTime(e.target.value)}
                />
                <span>Seconds</span>
            </div>
            <Button
                className="action-button"
                variant="contained"
                loading={vault.isLoading}
                loadingPosition="center"
                disabled={button.disabled}
                onClick={() => vault.handleButton(balance)}
            >
                {button.name}
            </Button>
        </div>
    );
}
