"use client";

import { PrivyProvider } from "@privy-io/react-auth";
import { DemoSessionProvider } from "@/state/demo-session-provider";
import { resolvePrivyDefaultChain } from "@/lib/privy/chains";

const appearance = {
  accentColor: "#ff4500" as const,
  showWalletLoginFirst: true,
  walletChainType: "ethereum-only" as const,
};

function isValidPrivyAppId(value: string | undefined): value is string {
  return Boolean(value && value.trim().length > 0);
}

export function ProvidersClient({ children }: { children: React.ReactNode }) {
  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;
  const defaultChain = resolvePrivyDefaultChain(
    process.env.NEXT_PUBLIC_PRIVY_DEFAULT_CHAIN,
  );

  if (!isValidPrivyAppId(privyAppId)) {
    return (
      <DemoSessionProvider privyDisabledReason="Set NEXT_PUBLIC_PRIVY_APP_ID to a valid Privy app id.">
        {children}
      </DemoSessionProvider>
    );
  }

  return (
    <PrivyProvider
      appId={privyAppId}
      config={{
        appearance,
        loginMethods: ["email"],
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
        },
        defaultChain,
        supportedChains: [defaultChain],
      }}
    >
      <DemoSessionProvider>{children}</DemoSessionProvider>
    </PrivyProvider>
  );
}
