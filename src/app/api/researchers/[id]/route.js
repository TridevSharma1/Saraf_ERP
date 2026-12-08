import { createEntityItemHandlers } from '@/lib/server/entityHandlers';
import { Researcher } from '@/lib/server/models/Entities';

export const { PUT, DELETE } = createEntityItemHandlers(Researcher, 'Researcher', ['researchers']);
