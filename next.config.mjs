/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'bcryptjs', 'nodemailer', 'cloudinary'],
  images: {
    unoptimized: true
  }
};

export default nextConfig;
