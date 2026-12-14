import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Media } from './collections/Media'
import { Directory } from './collections/Directory'
import { Articles } from './collections/Articles'
import { Users } from './collections/Users'
import { Events } from './collections/Events'
import { History } from './collections/History'
import { StoryMemories } from './collections/StoryMemories'
import { LostMissoulaStories } from './collections/LostMissoulaStories'
import { Partners } from './collections/Partners'
import { Gallery } from './collections/Gallery'
import { CuratorProfile } from './globals/CuratorProfile'
import { HeroCommunityPartner } from './globals/HeroCommunityPartner'
import { CategorySponsorPartner } from './globals/CategorySponsorPartner'
import { SpotlightProgramPartner } from './globals/SpotlightProgramPartner'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const payloadSecret = process.env.PAYLOAD_SECRET

if (!payloadSecret && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET must be configured in production.')
}

let connectionString = process.env.DATABASE_URI || ''

// Self-healing fallback: If running on Vercel, ignore any local database connection string
if (
  process.env.VERCEL === '1' &&
  (connectionString.includes('127.0.0.1') || connectionString.includes('localhost'))
) {
  console.warn('Vercel environment detected. Ignoring local DATABASE_URI and falling back to POSTGRES_URL.')
  connectionString = ''
}

if (!connectionString) {
  connectionString = process.env.POSTGRES_URL || ''
}

if (connectionString) {
  try {
    const parsedUrl = new URL(connectionString)
    parsedUrl.searchParams.set('uselibpqcompat', 'true')
    connectionString = parsedUrl.toString()
  } catch (err) {
    console.error('Failed to parse database connection string', err)
  }
}

const whitelist = [
  'https://www.missoulalegends.com',
  'https://missoulalegends.com',
  'https://missoula-legends.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined,
].filter(Boolean) as string[]

export default buildConfig({
  admin: {
    importMap: { baseDir: path.resolve(dirname) },
    user: 'users',
  },
  cors: whitelist,
  csrf: whitelist,
  sharp,
  editor: lexicalEditor({}),
  collections: [Media, Directory, Articles, Users, Events, History, Partners, Gallery, LostMissoulaStories, StoryMemories],
  globals: [CuratorProfile, HeroCommunityPartner, CategorySponsorPartner, SpotlightProgramPartner],
  secret: payloadSecret || 'local-development-only-secret',
  db: postgresAdapter({
    pool: {
      connectionString,
      max: 3,
      idleTimeoutMillis: 0,
      allowExitOnIdle: true,
    },
    push: true,
  }),
  plugins: [
    vercelBlobStorage({
      collections: {
        media: {
          disablePayloadAccessControl: true,
        },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
