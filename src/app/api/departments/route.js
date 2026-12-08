import { createEntityCollectionHandlers } from '@/lib/server/entityHandlers';
import { Department } from '@/lib/server/models/Entities';

export const { GET, POST } = createEntityCollectionHandlers(Department, 'DEP-', 'Department', {
  read: null,
  write: ['departments']
});
