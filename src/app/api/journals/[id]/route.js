import { createEntityItemHandlers } from '@/lib/server/entityHandlers';
import { Journal } from '@/lib/server/models/Entities';

export const { PUT, DELETE } = createEntityItemHandlers(Journal, 'Journal', ['settings', 'papers']);
