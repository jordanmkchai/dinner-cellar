// Synthetic fixture only. Never copy this into any deployed environment.
process.env.JWT_SECRET = "test-fixture-only-no-real-credentials-0000000000000000";

// Preserve existing Floot/Jasmine policy specs when running them locally.
import { vi, expect } from "vitest";
vi.stubGlobal("jasmine", { createSpy: () => {
  const spy = vi.fn();
  return Object.assign(spy, { and: {
    callFake(implementation: (...args: unknown[]) => unknown) { spy.mockImplementation(implementation); return spy; },
    returnValue(value: unknown) { spy.mockReturnValue(value); return spy; },
  } });
} });
vi.stubGlobal("expectAsync", (value: Promise<unknown>) => ({ toBeResolvedTo: (expected: unknown) => expect(value).resolves.toEqual(expected) }));
