import { useState, useEffect } from "react"
import User from "./components/User";

function getNetworkName(chainId) {
  switch (chainId) {
    case 1:
      return "Ethereum Mainnet";
    case 11155111:
      return "Sepolia Testnet";
    case 80002:
      return "Polygon Amoy";
    default:
      return "unknown Network";

  }
}

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [hasMetaMask, setHasMetaMask] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [chainId, setChainId] = useState(null);

  useEffect(() => {
    if (!window.ethereum) {
      setHasMetaMask(false)
      return
    }

    setHasMetaMask(true)

    async function getNetwork() {
      try {
        const chainIdHex = await window.ethereum.request({
          method: "eth_chainId"
        })

        setChainId(parseInt(chainIdHex, 16))
      } catch (error) {
        console.error("Failed to get network : ", error)
      }
    }

    function handleAccountsChanged(accounts) {
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setIsConnected(true)
      } else {
        setWalletAddress("")
        setIsConnected(false)
      }
    }

    function handleChainChanged(chainIdHex) {
      setChainId(parseInt(chainIdHex, 16))
    }

    getNetwork()

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    )

    window.ethereum.on(
      "chainChanged",
      handleChainChanged

    )

    return () => {
      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      )
      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      )
    }
  }, [])

  async function handleConnect() {
    if (!window.ethereum) return;

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts"
      })

      if (accounts.length > 0) {
        setWalletAddress(accounts[0])
        setIsConnected(true)
      }
    } catch (error) {
      console.error("Wallet COnnection failed : ", error)
    }
  }
  
  return (
    <div>
      <h1>My Crypto Wallet</h1>

      {hasMetaMask ? (
        <p>wallet Provider detected</p>
      ) : (
        <p>Please install MetaMask</p>
      )}

      <h2>Network Information</h2>

      <p>
        Network : {chainId !== null
          ? getNetworkName(chainId) :
          "Loading..."}
      </p>

      {isConnected ? (
        <div>
          <p>Wallet Addresss : {walletAddress}</p>
          <User walletAddress={walletAddress} />
        </div>

      ) : (
        <div>
          <p>Wallet Not Connected</p>

          {hasMetaMask && (
            <button onClick={handleConnect}>
              Connect Wallet
            </button>
          )}
        </div>
      )}
      
    </div>
  )
}

export default App;