import { BrowserRouter, Routes, Route } from "react-router";
import { useAppKitAccount } from "@reown/appkit/react";
import DashboardLayout from "./components/layout/DashboardLayout";
import User from "./pages/User";
import Admin from "./pages/Admin";
import { Toaster } from "react-hot-toast";

export default function App() {
    const { address, isConnected } = useAppKitAccount();
    const walletAddress = isConnected ? address : undefined;

    return (
        <BrowserRouter>
            <Toaster
                position="bottom-right"
                toastOptions={{
                    duration: 4000,
                    style: {
                        background: "#1e293b",
                        color: "#f1f5f9",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        padding: "16px",
                        fontSize: "14px"
                    }
                }}
            />
            <Routes>
                <Route element={<DashboardLayout />}>
                    <Route path="/" element={<User walletAddress={walletAddress} />} />
                    <Route path="/admin" element={<Admin walletAddress={walletAddress} />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}