import { createEntityItemHandlers } from '@/lib/server/entityHandlers';
import { Category } from '@/lib/server/models/Entities';

export const { PUT, DELETE } = createEntityItemHandlers(Category, 'Category', ['categories']);
