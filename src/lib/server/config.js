export function getServerConfig() {
  return {
    mongoUri: process.env.MONGODB_URI || '',
    jwtSecret: process.env.JWT_SECRET || 'saraf-erp-fallback-secret',
    adminEmail: (process.env.ADMIN_EMAIL || 'admin@sarafacademy.org').trim(),
    adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
    cloudinary: {
      cloudName: (process.env.CLOUD_NAME || '').trim(),
      apiKey: (process.env.API_KEY || '').trim(),
      apiSecret: (process.env.API_SECRET || '').trim()
    },
    r2: {
      accessKey: (process.env.R2_ACCESS_KEY || '').trim(),
      secretKey: (process.env.R2_SECRET_KEY || '').trim(),
      bucketName: (process.env.R2_BUCKET_NAME || '').trim(),
      endpoint: (process.env.R2_ENDPOINT || '').trim().replace(/\/+$/, ''),
      publicUrl: (process.env.R2_PUBLIC_URL || '').trim().replace(/\/+$/, '')
    },
    email: {
      host: (process.env.EMAIL_HOST || '').trim(),
      port: Number(process.env.EMAIL_PORT) || 587,
      user: (process.env.EMAIL_HOST_USER || '').trim(),
      pass: (process.env.EMAIL_HOST_PASSWORD || '').trim(),
      useTls: String(process.env.EMAIL_USE_TLS || 'True').toLowerCase() === 'true',
      from: (process.env.DEFAULT_FROM_EMAIL || process.env.EMAIL_HOST_USER || '').trim()
    }
  };
}
