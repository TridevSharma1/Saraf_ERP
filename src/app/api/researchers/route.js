import { createEntityCollectionHandlers } from '@/lib/server/entityHandlers';
import { Researcher } from '@/lib/server/models/Entities';

export const { GET, POST } = createEntityCollectionHandlers(Researcher, 'RES-', 'Researcher', {
  read: ['researchers', 'dashboard'],
  write: ['researchers']
});
