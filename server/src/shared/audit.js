import { Models } from './db.js';

export async function recordAudit({ userId, entity, entityId, action, changes }) {
  try {
    await Models.AuditLog.create({ userId, entity, entityId, action, changes });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Failed to record audit log', e);
  }
}

