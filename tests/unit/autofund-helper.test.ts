import { describe, expect, it } from "vitest";
import { shouldAttemptAutofund } from "@/lib/deposits/autofund";

describe("shouldAttemptAutofund", () => {
  it("returns true for sandbox rUSD on Base", () => {
    expect(
      shouldAttemptAutofund({
        defaultChain: "base-sepolia",
        currency: "rusd",
        network: "base",
      }),
    ).toBe(true);
  });

  it("returns false for production chain", () => {
    expect(
      shouldAttemptAutofund({
        defaultChain: "base",
        currency: "rusd",
        network: "base",
      }),
    ).toBe(false);
  });

  it("returns false for non-rusd assets", () => {
    expect(
      shouldAttemptAutofund({
        defaultChain: "base-sepolia",
        currency: "usdc",
        network: "base",
      }),
    ).toBe(false);
  });
});
