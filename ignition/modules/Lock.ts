import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("LockModule", (m) => {
  //const owner = m.getAccount("owner"); // first account from your config
  const tokenAddress = m.getParameter(
  "tokenAddress",
  );
  const lock = m.contract("Lock", [tokenAddress]);

  return { lock };
});
