import { useLocation } from "react-router";
import { User, ShieldUser } from "lucide-react";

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
                {title == "User" ? (
                    <h2>
                        <User size={20}/>
                        <span>User</span>
                    </h2>
                ) : (
                    <h2>
                        <ShieldUser size ={20}/>
                        <span>Admin</span>
                    </h2>
                )}
            </div>
            <div className="header-right">
                <appkit-network-button />
                <appkit-button />
            </div>
        </header>
    );
}
