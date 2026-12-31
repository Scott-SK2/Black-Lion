import 'dotenv/config'

// Les tests n'utilisent jamais la base de développement.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgres://blp:blp@127.0.0.1:5432/blp_test'
process.env.PAYLOAD_SECRET = process.env.PAYLOAD_SECRET || 'secret-de-test-0123456789'
delete process.env.SMTP_HOST
delete process.env.S3_BUCKET
