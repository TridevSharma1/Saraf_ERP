import { formatRelativeTime } from './idGenerator';
import { Activity } from './models/Entities';

export async function logActivity(action, user = 'Administrator', type = 'update') {
  try {
    await Activity.create({
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      user,
      type
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
}

export async function getRecentActivities(limit = 20) {
  const docs = await Activity.find().sort({ createdAt: -1 }).limit(limit).lean();
  return docs.map((d) => ({
    id: d.id,
    action: d.action,
    user: d.user,
    type: d.type,
    createdAt: d.createdAt,
    time: formatRelativeTime(d.createdAt)
  }));
}
