export function extractPrivyEmail(user: unknown): string | null {
  if (!user || typeof user !== "object") return null;

  const record = user as Record<string, unknown>;
  const directEmail = record.email;

  if (directEmail && typeof directEmail === "object") {
    const candidate = (directEmail as Record<string, unknown>).address;
    if (typeof candidate === "string" && candidate.includes("@")) {
      return candidate.trim().toLowerCase();
    }
  }

  const linkedAccounts = record.linkedAccounts;
  if (Array.isArray(linkedAccounts)) {
    for (const linked of linkedAccounts) {
      if (!linked || typeof linked !== "object") continue;
      const linkedRecord = linked as Record<string, unknown>;
      if (linkedRecord.type !== "email") continue;
      const address = linkedRecord.address;
      if (typeof address === "string" && address.includes("@")) {
        return address.trim().toLowerCase();
      }
    }
  }

  return null;
}

export function buildExternalUserId(input: {
  email: string | null;
  walletAddress: string;
  prefix?: string;
}): string {
  const prefix = (input.prefix ?? "privy-demo").trim() || "privy-demo";
  if (input.email) {
    const normalized = input.email.trim().toLowerCase();
    return `${prefix}:${normalized}`;
  }

  const normalizedWallet = input.walletAddress.trim();
  return `${prefix}:wallet:${normalizedWallet}`;
}
