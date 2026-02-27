"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useCreateWallet, usePrivy, useWallets } from "@privy-io/react-auth";
import {
  bootstrapPartnerSession,
  MachinesPartnerClient,
  MachinesPartnerError,
} from "@/lib/machines-partner-client";
import {
  buildExternalUserId,
  extractPrivyEmail,
} from "@/lib/privy/session-identity";
import type { SessionPayload } from "@/types/partner";

type DemoSessionContextValue = {
  loading: boolean;
  error: string | null;
  session: SessionPayload | null;
  client: MachinesPartnerClient | null;
  refreshSession: () => Promise<void>;
  authStatus: "loading" | "logged-in" | "logged-out" | "not-configured";
  walletAddress: string | null;
  providerConfigured: boolean;
  providerError: string | null;
  login: () => void;
  logout: () => Promise<void>;
  onboarding: {
    loading: boolean;
    step: "kyc" | "verification" | "agreements" | "ready";
    kycStatus: string | null;
    agreementsAccepted: boolean | null;
    error: string | null;
  };
  refreshOnboarding: () => Promise<void>;
  acceptAgreements: () => Promise<void>;
};

const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);
const PARTNER_PROXY_BASE_URL = "/api/partner/proxy";

function DisabledDemoSessionProvider(
  props: { children: React.ReactNode; reason: string },
) {
  const value = useMemo<DemoSessionContextValue>(
    () => ({
      loading: false,
      error: null,
      session: null,
      client: null,
      refreshSession: async () => undefined,
      authStatus: "not-configured",
      walletAddress: null,
      providerConfigured: false,
      providerError: props.reason,
      login: () => undefined,
      logout: async () => undefined,
      onboarding: {
        loading: false,
        step: "kyc",
        kycStatus: null,
        agreementsAccepted: null,
        error: null,
      },
      refreshOnboarding: async () => undefined,
      acceptAgreements: async () => undefined,
    }),
    [props.reason],
  );

  return (
    <DemoSessionContext.Provider value={value}>
      {props.children}
    </DemoSessionContext.Provider>
  );
}

function ActiveDemoSessionProvider({ children }: { children: React.ReactNode }) {
  const {
    ready: privyReady,
    authenticated,
    user,
    login: privyLogin,
    logout: privyLogout,
  } = usePrivy();
  const { wallets, ready: walletsReady } = useWallets();
  const { createWallet } = useCreateWallet();

  const [session, setSession] = useState<SessionPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [onboarding, setOnboarding] = useState<DemoSessionContextValue["onboarding"]>({
    loading: true,
    step: "kyc",
    kycStatus: null,
    agreementsAccepted: null,
    error: null,
  });

  const walletCreateInFlightRef = useRef(false);
  const lastBootstrapRef = useRef<string | null>(null);

  const authStatus: DemoSessionContextValue["authStatus"] = useMemo(() => {
    if (!privyReady) return "loading";
    return authenticated ? "logged-in" : "logged-out";
  }, [authenticated, privyReady]);

  const primaryWalletAddress = useMemo(() => {
    const ethereumWallet = wallets.find((wallet) => wallet.type === "ethereum");
    return ethereumWallet?.address ?? null;
  }, [wallets]);

  const resolveExternalUserId = useCallback(
    (fallbackWalletAddress: string) => {
      const email = extractPrivyEmail(user);
      return buildExternalUserId({
        email,
        walletAddress: fallbackWalletAddress,
        prefix: process.env.NEXT_PUBLIC_MACHINES_PARTNER_EXTERNAL_USER_PREFIX,
      });
    },
    [user],
  );

  const refreshSession = useCallback(async () => {
    if (!primaryWalletAddress) {
      setSession(null);
      return;
    }

    const externalUserId = resolveExternalUserId(primaryWalletAddress);

    setLoading(true);
    setError(null);

    try {
      const nextSession = await bootstrapPartnerSession({
        externalUserId,
        wallet: {
          chain: "evm",
          address: primaryWalletAddress,
        },
      });
      setSession(nextSession);
      lastBootstrapRef.current = `${externalUserId}:${primaryWalletAddress}`;
    } catch (cause) {
      const message =
        cause instanceof MachinesPartnerError
          ? cause.message
          : cause instanceof Error
            ? cause.message
            : "failed to bootstrap partner session";
      setError(message);
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [primaryWalletAddress, resolveExternalUserId]);

  useEffect(() => {
    if (authStatus === "logged-in" && walletsReady && !primaryWalletAddress) {
      if (walletCreateInFlightRef.current) {
        return;
      }

      walletCreateInFlightRef.current = true;
      setError(null);
      void createWallet()
        .catch((cause) => {
          const message =
            cause instanceof Error
              ? cause.message
              : "failed to create embedded wallet";
          setError(message);
        })
        .finally(() => {
          walletCreateInFlightRef.current = false;
        });
      return;
    }

    if (authStatus === "logged-in") {
      return;
    }

    walletCreateInFlightRef.current = false;
    setSession(null);
    setError(null);
    setLoading(false);
    setOnboarding({
      loading: false,
      step: "kyc",
      kycStatus: null,
      agreementsAccepted: null,
      error: null,
    });
    lastBootstrapRef.current = null;
  }, [authStatus, createWallet, primaryWalletAddress, walletsReady]);

  useEffect(() => {
    if (authStatus !== "logged-in") return;
    if (!primaryWalletAddress) return;

    const externalUserId = resolveExternalUserId(primaryWalletAddress);
    const bootstrapKey = `${externalUserId}:${primaryWalletAddress}`;
    if (session && lastBootstrapRef.current === bootstrapKey) return;
    if (loading && lastBootstrapRef.current === bootstrapKey) return;

    void refreshSession();
  }, [
    authStatus,
    loading,
    primaryWalletAddress,
    refreshSession,
    resolveExternalUserId,
    session,
  ]);

  const client = useMemo(() => {
    if (!session?.sessionToken) return null;
    return new MachinesPartnerClient({
      baseUrl: PARTNER_PROXY_BASE_URL,
      sessionToken: session.sessionToken,
    });
  }, [session]);

  const refreshOnboarding = useCallback(async () => {
    if (!client) {
      setOnboarding({
        loading: false,
        step: "kyc",
        kycStatus: null,
        agreementsAccepted: null,
        error: null,
      });
      return;
    }

    setOnboarding((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    try {
      const kyc = await client.getKycStatus();

      if (kyc.status !== "approved") {
        const hasVerificationLink = Boolean(
          kyc.completionLink || kyc.externalVerificationLink,
        );
        setOnboarding({
          loading: false,
          step: hasVerificationLink ? "verification" : "kyc",
          kycStatus: kyc.status,
          agreementsAccepted: null,
          error: null,
        });
        return;
      }

      try {
        const agreements = await client.getAgreements();
        const accepted = Boolean(agreements.accepted);
        setOnboarding({
          loading: false,
          step: accepted ? "ready" : "agreements",
          kycStatus: kyc.status,
          agreementsAccepted: accepted,
          error: null,
        });
      } catch (cause) {
        const message =
          cause instanceof Error ? cause.message : "unable to read agreements";
        setOnboarding({
          loading: false,
          step: "agreements",
          kycStatus: kyc.status,
          agreementsAccepted: false,
          error: message,
        });
      }
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "unable to load onboarding state";
      setOnboarding({
        loading: false,
        step: "kyc",
        kycStatus: null,
        agreementsAccepted: null,
        error: message,
      });
    }
  }, [client]);

  const acceptAgreements = useCallback(async () => {
    if (!client) return;
    await client.acceptAgreements();
    await refreshOnboarding();
  }, [client, refreshOnboarding]);

  useEffect(() => {
    if (!client) return;
    void refreshOnboarding();
  }, [client, session?.sessionId, refreshOnboarding]);

  const logout = async () => {
    await Promise.resolve(privyLogout());
  };

  const login = useCallback(() => {
    privyLogin({ loginMethods: ["email"] });
  }, [privyLogin]);

  const value = useMemo<DemoSessionContextValue>(
    () => ({
      loading,
      error,
      session,
      client,
      refreshSession,
      authStatus,
      walletAddress: primaryWalletAddress,
      providerConfigured: true,
      providerError: null,
      login,
      logout,
      onboarding,
      refreshOnboarding,
      acceptAgreements,
    }),
    [
      acceptAgreements,
      authStatus,
      client,
      error,
      loading,
      login,
      logout,
      onboarding,
      primaryWalletAddress,
      refreshOnboarding,
      refreshSession,
      session,
    ],
  );

  return (
    <DemoSessionContext.Provider value={value}>
      {children}
    </DemoSessionContext.Provider>
  );
}

export function DemoSessionProvider(props: {
  children: React.ReactNode;
  privyDisabledReason?: string;
}) {
  if (props.privyDisabledReason) {
    return (
      <DisabledDemoSessionProvider reason={props.privyDisabledReason}>
        {props.children}
      </DisabledDemoSessionProvider>
    );
  }

  return <ActiveDemoSessionProvider>{props.children}</ActiveDemoSessionProvider>;
}

export function useDemoSession() {
  const value = useContext(DemoSessionContext);
  if (!value) {
    throw new Error("useDemoSession must be used within DemoSessionProvider");
  }
  return value;
}
