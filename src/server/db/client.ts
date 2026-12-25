import { Client, type ClientConfig } from "pg";

const CONNECT_TIMEOUT_MS = 8_000;
const STATEMENT_TIMEOUT_MS = 10_000;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

/** Enables SSL for remote cloud DBs (Supabase, Neon) while keeping localhost plain. */
function resolveSslOption(connectionUri: string): ClientConfig["ssl"] {
  try {
    const parsed = new URL(connectionUri);
    const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase();

    if (sslMode === "disable") return false;
    if (LOCAL_HOSTS.has(parsed.hostname) && !sslMode) return false;

    return { rejectUnauthorized: false };
  } catch {
    return { rejectUnauthorized: false };
  }
}

/** Creates a short-lived pg Client with safe timeouts and cloud-friendly SSL. */
export function createPgClient(connectionUri: string): Client {
  return new Client({
    connectionString: connectionUri,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
    statement_timeout: STATEMENT_TIMEOUT_MS,
    ssl: resolveSslOption(connectionUri),
  });
}

/** Opens a pg Client, runs work, and ALWAYS closes the connection in finally. */
export async function withPgClient<T>(
  connectionUri: string,
  work: (client: Client) => Promise<T>
): Promise<T> {
  const client = createPgClient(connectionUri);
  try {
    await client.connect();
    return await work(client);
  } finally {
    await client.end().catch(() => {
      // Ignore close errors if the connection was never established
    });
  }
}

/** Verifies that a Postgres URI is reachable and credentials are valid. */
export async function testPgConnection(connectionUri: string): Promise<void> {
  await withPgClient(connectionUri, async (client) => {
    await client.query("SELECT 1");
  });
}
