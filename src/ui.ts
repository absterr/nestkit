import * as p from "@clack/prompts";

export function fail(message: string): never {
  p.cancel(message);
  process.exit(1);
}

export function ensure<T>(value: T): Exclude<T, symbol> {
  if (p.isCancel(value)) fail("Cancelled.");
  return value as Exclude<T, symbol>;
}

export function oneOf<T extends string>(
  flag: string,
  value: string,
  valid: readonly T[],
): T {
  const match = valid.find((v) => v === value);
  if (!match) fail(`Invalid --${flag} "${value}". Use: ${valid.join(", ")}`);
  return match;
}

// Skip flag wins, then the yes flag, then the default when there is no TTY, then ask
export async function decide(
  yes: boolean | undefined,
  skip: boolean | undefined,
  message: string,
): Promise<boolean> {
  if (skip) return false;
  if (yes || !process.stdin.isTTY) return true;
  return ensure(await p.confirm({ message, initialValue: true }));
}
