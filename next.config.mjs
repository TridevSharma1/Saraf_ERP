/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'bcryptjs', 'nodemailer', 'cloudinary', '@aws-sdk/client-s3'],
  images: {
    unoptimized: true
  }
};

export default nextConfig;
