import { NextResponse } from 'next/server';
import { formatActivityDoc } from '@/lib/server/activityLogger';
import { authorizeRequest } from '@/lib/server/auth';
import { Activity } from '@/lib/server/models/Entities';

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request) {
  const { errorResponse } = await authorizeRequest(request, { adminOnly: true });
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const staffId = (searchParams.get('staffId') || '').trim();
    const accountType = (searchParams.get('accountType') || '').trim();
    const section = (searchParams.get('section') || '').trim();
    const type = (searchParams.get('type') || '').trim();
    const search = (searchParams.get('search') || '').trim();
    const fromDate = (searchParams.get('fromDate') || '').trim();
    const toDate = (searchParams.get('toDate') || '').trim();
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 25));

    const query = {};
    if (staffId) {
      query.$or = [{ staffId }, { userId: staffId }];
    }
    if (accountType) {
      query.accountType = accountType;
    }
    if (section) {
      query.section = section;
    }
    if (type) {
      query.type = type;
    }
    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) {
        const start = new Date(`${fromDate}T00:00:00.000Z`);
        if (!Number.isNaN(start.getTime())) query.createdAt.$gte = start;
      }
      if (toDate) {
        const end = new Date(`${toDate}T23:59:59.999Z`);
        if (!Number.isNaN(end.getTime())) query.createdAt.$lte = end;
      }
      if (Object.keys(query.createdAt).length === 0) {
        delete query.createdAt;
      }
    }
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      const searchCond = {
        $or: [
          { action: rx },
          { user: rx },
          { staffId: rx },
          { userEmail: rx },
          { targetId: rx },
          { targetTitle: rx },
          { details: rx },
          { 'changes.label': rx },
          { 'changes.from': rx },
          { 'changes.to': rx }
        ]
      };
      if (query.$or) {
        query.$and = [{ $or: query.$or }, searchCond];
        delete query.$or;
      } else {
        query.$or = searchCond.$or;
      }
    }

    const [total, docs, staffActionsCount, updatesCount, createsCount, deletesCount] = await Promise.all([
      Activity.countDocuments(query),
      Activity.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Activity.countDocuments({ ...query, accountType: 'staff' }),
      Activity.countDocuments({ ...query, type: 'update' }),
      Activity.countDocuments({ ...query, type: 'create' }),
      Activity.countDocuments({ ...query, type: { $in: ['delete', 'reject'] } })
    ]);

    return NextResponse.json({
      activities: docs.map(formatActivityDoc),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary: {
        total,
        staffActions: staffActionsCount,
        updates: updatesCount,
        creates: createsCount,
        deletes: deletesCount
      }
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
