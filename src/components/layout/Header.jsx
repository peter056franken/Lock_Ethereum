import { useLocation } from "react-router";

export default function Header() {
    const location = useLocation();
    let title = "Overview";

    if (location.pathname === "/") {
        title = "User";
    } else if (location.pathname === "/admin") {
        title = "Admin";
    }

    return (
        <header className="header">
            <div className="header-title">
                <h1>Ethereum Lock Page</h1>
                <h2>{title}</h2>
            </div>
            <div className="header-right">
                <appkit-network-button />
                <appkit-button />
            </div>
        </header>
    );
}
