import { CheckCircle, AlertCircle } from "lucide-react";

export default function TransactionMessage({ message, error }) {
    if (!message && !error) return null;

    return (
        <div className={error ? "transaction-error" : "transaction-message"}>
            {error ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
            <span>{error || message}</span>
        </div>
    );
}