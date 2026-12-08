import { createEntityItemHandlers } from '@/lib/server/entityHandlers';
import { Department } from '@/lib/server/models/Entities';

export const { PUT, DELETE } = createEntityItemHandlers(Department, 'Department', ['departments']);
