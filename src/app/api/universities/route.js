import { createEntityCollectionHandlers } from '@/lib/server/entityHandlers';
import { University } from '@/lib/server/models/Entities';

export const { GET, POST } = createEntityCollectionHandlers(University, 'UNI-', 'University', {
  read: null,
  write: ['universities']
});
