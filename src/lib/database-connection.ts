export type DatabasePoolMode = 'session' | 'transaction'

const SUPABASE_POOLER_HOST_SUFFIX = '.pooler.supabase.com'
const SUPABASE_SESSION_PORT = '5432'
const SUPABASE_TRANSACTION_PORT = '6543'
// The production Postgres is a shared instance with max_connections = 50
// whose resident pools already hold most slots (Issue #234), so keep the
// per-instance footprint small and release idle connections quickly.
const SERVERLESS_POOL_MAX = 3
const SERVERLESS_POOL_IDLE_TIMEOUT_MS = 10_000
// Bound every wait on the database so a stalled or slot-exhausted Postgres
// (Issue #234: error 53300 left admin / Live Preview requests hanging)
// fails fast instead of blocking until the function runtime gives up.
const POOL_CONNECTION_TIMEOUT_MS = 5_000
const POOL_QUERY_TIMEOUT_MS = 30_000
const POOL_STATEMENT_TIMEOUT_MS = 30_000

export function resolveDatabasePoolMode(
  configuredMode: string | undefined,
  netlifyFunctionName: string | undefined,
): DatabasePoolMode | undefined {
  if (configuredMode === 'session' || configuredMode === 'transaction') {
    return configuredMode
  }

  return netlifyFunctionName ? 'transaction' : undefined
}

export function resolveDatabaseConnectionString(
  databaseUrl: string,
  poolMode: string | undefined,
): string {
  if (poolMode !== 'transaction') {
    return databaseUrl
  }

  try {
    const url = new URL(databaseUrl)

    if (!url.hostname.endsWith(SUPABASE_POOLER_HOST_SUFFIX) || url.port !== SUPABASE_SESSION_PORT) {
      return databaseUrl
    }

    url.port = SUPABASE_TRANSACTION_PORT
    return url.toString()
  } catch {
    return databaseUrl
  }
}

export function getDatabasePoolConfig(
  databaseUrl: string,
  poolMode: string | undefined,
): {
  connectionString: string
  max?: number
  idleTimeoutMillis?: number
  connectionTimeoutMillis: number
  query_timeout: number
  statement_timeout: number
} {
  const connectionString = resolveDatabaseConnectionString(databaseUrl, poolMode)

  if (poolMode === 'transaction') {
    return {
      connectionString,
      max: SERVERLESS_POOL_MAX,
      idleTimeoutMillis: SERVERLESS_POOL_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
      query_timeout: POOL_QUERY_TIMEOUT_MS,
      statement_timeout: POOL_STATEMENT_TIMEOUT_MS,
    }
  }

  return {
    connectionString,
    connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
    query_timeout: POOL_QUERY_TIMEOUT_MS,
    statement_timeout: POOL_STATEMENT_TIMEOUT_MS,
  }
}
