import {Wallet} from "lucide-react"
import { TOKEN_SYMBOL, TOKEN_DECIMALS } from "../../constants/token";
import TotalCard from "../common/totalCard";
import { formatUnits } from "viem";

export default function TotalBalance ({totalBalance}) {
    return (
        <TotalCard 
            title="Locked Total Balance"
            value={totalBalance === null ? "Loading..." : formatUnits(totalBalance, TOKEN_DECIMALS)}
            description={TOKEN_SYMBOL}
            icon={<Wallet />}
        />
    )
}