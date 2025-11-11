import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

// Initialize S3 client (works with both AWS S3 and Cloudflare R2)
const s3Client = new S3Client({
  region: process.env.STORAGE_REGION || 'auto',
  endpoint: process.env.STORAGE_ENDPOINT,
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID!,
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY!,
  },
})

const BUCKET_NAME = process.env.STORAGE_BUCKET_NAME!

export async function generateUploadUrl(
  fileName: string,
  fileType: string,
  userId: string
): Promise<{ uploadUrl: string; fileUrl: string; key: string }> {
  // Create unique file key
  const timestamp = Date.now()
  const key = `progress-photos/${userId}/${timestamp}-${fileName}`

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    ContentType: fileType,
  })

  // Generate presigned URL (valid for 5 minutes)
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 })

  // Construct public file URL
  const fileUrl = process.env.STORAGE_ENDPOINT
    ? `${process.env.STORAGE_ENDPOINT}/${BUCKET_NAME}/${key}`
    : `https://${BUCKET_NAME}.s3.${process.env.STORAGE_REGION}.amazonaws.com/${key}`

  return { uploadUrl, fileUrl, key }
}

export async function uploadFile(
  file: Buffer,
  fileName: string,
  fileType: string,
  userId: string
): Promise<string> {
  const timestamp = Date.now()
  const key = `progress-photos/${userId}/${timestamp}-${fileName}`

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file,
    ContentType: fileType,
  })

  await s3Client.send(command)

  // Return public URL
  const fileUrl = process.env.STORAGE_ENDPOINT
    ? `${process.env.STORAGE_ENDPOINT}/${BUCKET_NAME}/${key}`
    : `https://${BUCKET_NAME}.s3.${process.env.STORAGE_REGION}.amazonaws.com/${key}`

  return fileUrl
}
