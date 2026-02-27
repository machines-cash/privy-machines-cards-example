import { afterEach, describe, expect, it, vi } from "vitest";
import { createReadyWithdrawalWithRetry } from "@/lib/withdrawals/retry-ready";

describe("createReadyWithdrawalWithRetry", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns as soon as withdrawal becomes ready", async () => {
    vi.useFakeTimers();

    const create = vi
      .fn()
      .mockResolvedValueOnce({ status: "pending", retryAfterSeconds: 1 })
      .mockResolvedValueOnce({ status: "ready", retryAfterSeconds: null, id: "w1" });

    const promise = createReadyWithdrawalWithRetry({ create });
    await vi.advanceTimersByTimeAsync(1_000);

    await expect(promise).resolves.toMatchObject({ status: "ready", id: "w1" });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("throws after max retries", async () => {
    vi.useFakeTimers();

    const create = vi
      .fn()
      .mockResolvedValue({ status: "pending", retryAfterSeconds: 1 });

    const settled = createReadyWithdrawalWithRetry({ create })
      .then(
        () => null,
        (error) => error,
      );
    await vi.advanceTimersByTimeAsync(7_000);

    const error = await settled;
    expect(error).toBeInstanceOf(Error);
    if (error instanceof Error) {
      expect(error.message).toMatch(/still preparing/i);
    }
    expect(create).toHaveBeenCalledTimes(6);
  });
});
