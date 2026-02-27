"use client";

import { useDemoSession } from "@/state/demo-session-provider";

export function AuthGate(props: { children: React.ReactNode }) {
  const session = useDemoSession();

  if (!session.providerConfigured) {
    return (
      <div className="page-shell" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <div className="surface stack" style={{ width: "min(560px, 100%)", padding: 20 }}>
          <h1 style={{ margin: 0, fontSize: 30 }}>Machines Cards Demo</h1>
          <p className="muted" style={{ margin: 0 }}>
            Privy is not configured for this environment.
          </p>
          <div className="surface stack" style={{ padding: 14, gap: 8 }}>
            <strong style={{ fontSize: 14 }}>Required environment variable</strong>
            <code style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
              NEXT_PUBLIC_PRIVY_APP_ID=replace_me
            </code>
            {session.providerError ? (
              <p className="muted" style={{ margin: 0 }}>{session.providerError}</p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (session.authStatus === "loading") {
    return (
      <div className="page-shell" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <div className="surface" style={{ padding: 20 }}>
          <strong>Loading...</strong>
        </div>
      </div>
    );
  }

  if (session.authStatus !== "logged-in") {
    return (
      <div className="page-shell" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <div className="surface stack" style={{ width: "min(460px, 100%)", padding: 18, gap: 12 }}>
          <h1 style={{ margin: 0, fontSize: 32 }}>Machines Cards</h1>
          <p className="muted" style={{ margin: 0 }}>
            Sign in with email to continue.
          </p>
          <button type="button" className="btn btn-primary" onClick={session.login}>
            sign in
          </button>
        </div>
      </div>
    );
  }

  if (session.loading && !session.session) {
    return (
      <div className="page-shell" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <div className="surface" style={{ padding: 20 }}>
          <strong>Loading...</strong>
        </div>
      </div>
    );
  }

  if (session.error) {
    return (
      <div className="page-shell" style={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <div className="surface stack" style={{ padding: 20, width: "min(600px, 100%)" }}>
          <strong>Unable to start session</strong>
          <p className="muted" style={{ margin: 0 }}>{session.error}</p>
          <button type="button" className="btn btn-primary" onClick={() => void session.refreshSession()}>
            retry
          </button>
        </div>
      </div>
    );
  }

  return <>{props.children}</>;
}
