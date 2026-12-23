import { BrowserRouter, Routes, Route } from "react-router";
import { useAppKitAccount } from "@reown/appkit/react";
import DashboardLayout from "./components/layout/DashboardLayout";
import User from "./pages/User";
import Admin from "./pages/Admin";

export default function App() {
    const { address, isConnected } = useAppKitAccount();
    const walletAddress = isConnected ? address : undefined;

    return (
        <BrowserRouter>
            <Routes>
                <Route element={<DashboardLayout />}>
                    <Route path="/" element={<User walletAddress={walletAddress} />} />
                    <Route path="/admin" element={<Admin walletAddress={walletAddress} />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}