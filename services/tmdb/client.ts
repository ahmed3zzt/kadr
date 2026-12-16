import "server-only";

export type TmdbErrorKind = "config" | "http" | "rate-limit" | "network" | "timeout" | "invalid-response";

export class TmdbError extends Error {
  readonly kind: TmdbErrorKind;
  readonly status?: number;

  constructor(kind: TmdbErrorKind, message: string, status?: number) {
    super(message);
    this.name = "TmdbError";
    this.kind = kind;
    this.status = status;
  }
}

type QueryValue = string | number | boolean | undefined | null;

export interface TmdbRequestOptions {
  params?: Record<string, QueryValue>;
  revalidate?: number;
  retries?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  token?: string;
  baseUrl?: string;
}

const DEFAULT_BASE_URL = "https://api.themoviedb.org/3";
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

export function isTmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_READ_ACCESS_TOKEN?.trim());
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function retryDelay(response: Response | null, attempt: number): number {
  const retryAfter = response?.headers.get("retry-after");
  if (retryAfter) {
    const seconds = Number.parseFloat(retryAfter);
    if (Number.isFinite(seconds)) return Math.min(Math.max(seconds * 1000, 0), 2000);
  }
  return 250 * 2 ** attempt;
}

export async function tmdbFetch<T>(path: string, options: TmdbRequestOptions = {}): Promise<T> {
  const token = options.token ?? process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new TmdbError("config", "TMDB_READ_ACCESS_TOKEN is not configured.");
  }

  const baseUrl = (options.baseUrl ?? process.env.TMDB_API_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  const url = new URL(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`);
  url.searchParams.set("language", "ar-SA");

  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const retries = options.retries ?? 2;
  const timeoutMs = options.timeoutMs ?? 8000;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const init: RequestInit & { next?: { revalidate: number } } = {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      };

      if (!options.fetchImpl) {
        init.next = { revalidate: options.revalidate ?? 3600 };
      }

      const response = await fetchImpl(url, init);

      if (!response.ok) {
        if (RETRYABLE_STATUSES.has(response.status) && attempt < retries) {
          await sleep(retryDelay(response, attempt));
          continue;
        }

        let message = `TMDB request failed with ${response.status}.`;
        try {
          const body = (await response.json()) as { status_message?: string };
          if (body.status_message) message = body.status_message;
        } catch {
          // Keep the status-based message.
        }

        throw new TmdbError(response.status === 429 ? "rate-limit" : "http", message, response.status);
      }

      try {
        return (await response.json()) as T;
      } catch {
        throw new TmdbError("invalid-response", "TMDB returned an invalid JSON response.");
      }
    } catch (error) {
      if (error instanceof TmdbError) throw error;

      const isTimeout = error instanceof Error && error.name === "AbortError";
      if (attempt < retries) {
        await sleep(retryDelay(null, attempt));
        continue;
      }

      throw new TmdbError(
        isTimeout ? "timeout" : "network",
        isTimeout ? "TMDB request timed out." : "Could not reach TMDB.",
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new TmdbError("network", "Could not reach TMDB.");
}
