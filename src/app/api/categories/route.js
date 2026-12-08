import { createEntityCollectionHandlers } from '@/lib/server/entityHandlers';
import { Category } from '@/lib/server/models/Entities';

export const { GET, POST } = createEntityCollectionHandlers(Category, 'CAT-', 'Category', {
  read: null,
  write: ['categories']
});
