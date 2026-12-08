import { createEntityItemHandlers } from '@/lib/server/entityHandlers';
import { University } from '@/lib/server/models/Entities';

export const { PUT, DELETE } = createEntityItemHandlers(University, 'University', ['universities']);
