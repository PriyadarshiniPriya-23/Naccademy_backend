const { AuditLog } = require('../models');

/**
 * Create audit log entry
 */
async function createLog({
  userId,
  action,
  resourceType,
  resourceId,
  oldValue,
  newValue,
  ipAddress,
  userAgent,
}) {
  try {
    const log = await AuditLog.create({
      user_id: userId || null,
      action,
      resource_type: resourceType || null,
      resource_id: resourceId || null,
      old_value: oldValue || null,
      new_value: newValue || null,
      ip_address: ipAddress || null,
      user_agent: userAgent || null,
    });

    return log;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw - audit logging shouldn't break the main flow
    return null;
  }
}

/**
 * Get audit logs with filters
 */
async function getLogs({ userId, resourceType, action, limit = 100, offset = 0 }) {
  const where = {};

  if (userId) where.user_id = userId;
  if (resourceType) where.resource_type = resourceType;
  if (action) where.action = action;

  const logs = await AuditLog.findAll({
    where,
    include: [
      {
        model: require('../models').User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  const total = await AuditLog.count({ where });

  return {
    logs,
    total,
    limit,
    offset,
  };
}

module.exports = {
  createLog,
  getLogs,
};
