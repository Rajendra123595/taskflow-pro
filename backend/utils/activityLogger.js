const ACTIVITY_TYPES = {
  CREATED: 'created',
  UPDATED: 'updated',
  STATUS_CHANGED: 'status_changed',
  PRIORITY_CHANGED: 'priority_changed',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
  RESTORED: 'restored',
  DELETED: 'deleted',
  DUPLICATED: 'duplicated',
  FAVORITED: 'favorited',
  PINNED: 'pinned',
  CHECKLIST: 'checklist_updated',
  NOTES: 'notes_updated',
  DUE_DATE: 'due_date_changed',
};

const buildActivityEntry = (type, message, metadata = {}) => ({
  type,
  message,
  metadata,
  timestamp: new Date(),
});

const logActivity = (updates, type, message, metadata = {}) => {
  const entry = buildActivityEntry(type, message, metadata);
  if (!updates.$push) updates.$push = {};
  updates.$push.activityLog = entry;
  return updates;
};

const detectChanges = (existing, incoming) => {
  const activities = [];

  if (incoming.status && incoming.status !== existing.status) {
    activities.push(
      buildActivityEntry(
        ACTIVITY_TYPES.STATUS_CHANGED,
        `Status changed from ${existing.status} to ${incoming.status}`,
        { from: existing.status, to: incoming.status }
      )
    );
    if (incoming.status === 'completed') {
      activities.push(buildActivityEntry(ACTIVITY_TYPES.COMPLETED, 'Task marked as completed'));
    }
  }

  if (incoming.priority && incoming.priority !== existing.priority) {
    activities.push(
      buildActivityEntry(
        ACTIVITY_TYPES.PRIORITY_CHANGED,
        `Priority changed from ${existing.priority} to ${incoming.priority}`,
        { from: existing.priority, to: incoming.priority }
      )
    );
  }

  if (incoming.dueDate !== undefined) {
    const oldDate = existing.dueDate?.toISOString?.() || null;
    const newDate = incoming.dueDate ? new Date(incoming.dueDate).toISOString() : null;
    if (oldDate !== newDate) {
      activities.push(
        buildActivityEntry(ACTIVITY_TYPES.DUE_DATE, 'Due date updated', { from: oldDate, to: newDate })
      );
    }
  }

  if (incoming.notes !== undefined && incoming.notes !== existing.notes) {
    activities.push(buildActivityEntry(ACTIVITY_TYPES.NOTES, 'Notes updated'));
  }

  if (incoming.checklist !== undefined) {
    activities.push(buildActivityEntry(ACTIVITY_TYPES.CHECKLIST, 'Checklist updated'));
  }

  return activities;
};

module.exports = { ACTIVITY_TYPES, buildActivityEntry, logActivity, detectChanges };
