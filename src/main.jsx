
import React from "react";
import ReactDOM from "react-dom/client";

import { WagmiProvider } from "wagmi";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { wagmiAdapter } from "./lib/config";

import App from "./App";

import "./index.css";


const queryClient = new QueryClient();


ReactDOM.createRoot(document.getElementById("root")).render(

    <React.StrictMode>

        <WagmiProvider config={wagmiAdapter.wagmiConfig}>

            <QueryClientProvider client={queryClient}>

                <App />

            </QueryClientProvider>

        </WagmiProvider>

    </React.StrictMode>

);
