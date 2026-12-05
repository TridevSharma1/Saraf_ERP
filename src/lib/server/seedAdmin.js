import bcrypt from 'bcryptjs';
import { getServerConfig } from './config';
import { Admin } from './models/Admin';
import { Organization } from './models/Organization';

export async function ensureAdminAndOrg() {
  const cfg = getServerConfig();
  const email = cfg.adminEmail.toLowerCase();
  const existingAdmin = await Admin.findOne({ email });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(cfg.adminPassword, 10);
    await Admin.create({
      email,
      passwordHash,
      passwordSource: 'env',
      name: 'Ajay Saraf',
      role: 'Chief Administrator',
      phone: '+91 98198 18171',
      avatarInitials: 'AS'
    });
  } else if (existingAdmin.passwordSource !== 'custom') {
    const matchesEnv = existingAdmin.passwordHash
      ? await bcrypt.compare(cfg.adminPassword, existingAdmin.passwordHash)
      : false;
    if (!matchesEnv) {
      existingAdmin.passwordHash = await bcrypt.hash(cfg.adminPassword, 10);
      existingAdmin.passwordSource = 'env';
      await existingAdmin.save();
    }
  }

  const orgCount = await Organization.countDocuments();
  if (orgCount === 0) {
    await Organization.create({
      email: cfg.adminEmail
    });
  }
}
