const MAX_WITHDRAWAL_RETRIES = 6;

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createReadyWithdrawalWithRetry<T extends {
  status: "pending" | "ready";
  retryAfterSeconds: number | null;
}>(input: {
  create: () => Promise<T>;
}) {
  let attempt = 0;
  while (attempt < MAX_WITHDRAWAL_RETRIES) {
    const response = await input.create();
    if (response.status === "ready") {
      return response;
    }
    const retryAfterMs = Math.max(
      1_000,
      (response.retryAfterSeconds ?? 5) * 1_000,
    );
    await sleep(retryAfterMs);
    attempt += 1;
  }

  throw new Error("Withdrawal is still preparing. Please try again.");
}
