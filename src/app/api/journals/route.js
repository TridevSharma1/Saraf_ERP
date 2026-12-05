import { createEntityCollectionHandlers } from '@/lib/server/entityHandlers';
import { Journal } from '@/lib/server/models/Entities';

export const { GET, POST } = createEntityCollectionHandlers(Journal, 'JRN-', 'Journal');
