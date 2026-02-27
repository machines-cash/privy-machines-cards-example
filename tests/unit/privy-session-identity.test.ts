import { describe, expect, it } from "vitest";
import {
  buildExternalUserId,
  extractPrivyEmail,
} from "@/lib/privy/session-identity";

describe("privy session identity", () => {
  it("extracts email from user.email.address", () => {
    const email = extractPrivyEmail({
      email: { address: "Demo@Machines.Cash" },
      linkedAccounts: [],
    });

    expect(email).toBe("demo@machines.cash");
  });

  it("extracts email from linked accounts fallback", () => {
    const email = extractPrivyEmail({
      linkedAccounts: [
        { type: "wallet", address: "0x123" },
        { type: "email", address: "alice@example.com" },
      ],
    });

    expect(email).toBe("alice@example.com");
  });

  it("builds email-based external user id", () => {
    const userId = buildExternalUserId({
      prefix: "privy-demo",
      email: "alice@example.com",
      walletAddress: "0xabc",
    });

    expect(userId).toBe("privy-demo:alice@example.com");
  });

  it("falls back to wallet-based external user id", () => {
    const userId = buildExternalUserId({
      prefix: "privy-demo",
      email: null,
      walletAddress: "0xabc",
    });

    expect(userId).toBe("privy-demo:wallet:0xabc");
  });
});
