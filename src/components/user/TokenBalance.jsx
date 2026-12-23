import { formatUnits } from "viem";
import { Wallet } from "lucide-react";
import { TOKEN_SYMBOL, TOKEN_DECIMALS } from "../../constants/token";
import StatCard from "../common/StatCard";

export default function TokenBalance({ balance }) {
    return (
        <StatCard
            title="Wallet Balance"
            value={balance === null ? "Loading..." : formatUnits(balance, TOKEN_DECIMALS)}
            description={TOKEN_SYMBOL}
            icon={<Wallet />}
        />
    );
}