export function shouldAttemptAutofund(input: {
  defaultChain: string | undefined;
  currency: string;
  network: string;
}) {
  const chain = (input.defaultChain ?? "base-sepolia").trim().toLowerCase();
  return (
    chain === "base-sepolia" &&
    input.currency.trim().toLowerCase() === "rusd" &&
    input.network.trim().toLowerCase() === "base"
  );
}
