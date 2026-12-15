import { postgresAdapter } from '@payloadcms/db-postgres'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { visualEditor } from 'payload-inline-visual-editor'

import { ContactSubmissions } from './collections/ContactSubmissions'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Posts } from './collections/Posts'
import { Schedule } from './collections/Schedule'
import { SocialLinks } from './collections/SocialLinks'
import { Users } from './collections/Users'
import { Works } from './collections/Works'
import { ContactSettings } from './globals/ContactSettings'
import { IntegrationSettings } from './globals/IntegrationSettings'
import { getDatabasePoolConfig, resolveDatabasePoolMode } from './lib/database-connection'
import { resolvePayloadAllowedOrigins } from './security/payload-origins'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const allowedOrigins = resolvePayloadAllowedOrigins()

const databasePoolMode = resolveDatabasePoolMode(
  process.env.PAYLOAD_DATABASE_POOL_MODE,
  process.env.AWS_LAMBDA_FUNCTION_NAME,
)
const databasePool = getDatabasePoolConfig(process.env.DATABASE_URL ?? '', databasePoolMode)

export default buildConfig({
  admin: {
    components: {
      // Operations overview (inbox volume, notification health, setup checklist, retention).
      beforeDashboard: ['/components/admin/OpsDashboard#OpsDashboard'],
    },
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Works, Posts, News, Schedule, SocialLinks, ContactSubmissions],
  // Spike (Issue #218): inline visual editing on top of Live Preview.
  // The editor only activates for collections that have a Live Preview URL
  // (Works / Posts / News) and stays inert for regular visitors.
  plugins: [visualEditor()],
  cors: {
    origins: allowedOrigins,
  },
  csrf: allowedOrigins,
  db: postgresAdapter({
    disableCreateDatabase: true,
    migrationDir: path.resolve(dirname, 'migrations'),
    pool: databasePool,
    push: false,
    schemaName: 'ivmz_home',
  }),
  defaultDepth: 1,
  defaultMaxTextLength: 10_000,
  globals: [ContactSettings, IntegrationSettings],
  graphQL: {
    disable: true,
  },
  maxDepth: 3,
  secret: process.env.PAYLOAD_SECRET ?? '',
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  sharp,
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
