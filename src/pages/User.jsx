import useTokenBalance from "../hooks/useTokenBalance";
import useVault from "../hooks/useVault";
import TokenBalance from "../components/user/TokenBalance";
import LockInfo from "../components/user/LockInfo";
import LockForm from "../components/user/LockForm";
import TransactionMessage from "../components/user/TransactionMessage";
import "../styles/user.css";
import "../styles/statcard.css";

export default function User({ walletAddress }) {
    return <UserContent key={walletAddress || ""} walletAddress={walletAddress} />;
}

function UserContent({ walletAddress }) {
    const vault = useVault(walletAddress);
    const { balance, balanceError } = useTokenBalance(walletAddress, vault.isLoading);
    
    if (!walletAddress) {
        return <p>Please connect Wallet</p>;
    }
    return (
        <div className="user-page">
            <TransactionMessage error={balanceError} />
            <TransactionMessage error={vault.vaultError} />
            <div className="stat-grid">
                <TokenBalance balance={balance} />
                {vault.vault && <LockInfo vault={vault.vault} />}
            </div>
            {vault.vault && <LockForm balance={balance} vault={vault} />}
        </div>
    );
}