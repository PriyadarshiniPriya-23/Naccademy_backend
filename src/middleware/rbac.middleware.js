const { Role, Permission, User } = require('../models');

/**
 * Check if user is SUPERADMIN
 */
const isSuperAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Ensure req.user is a Sequelize instance
    let user = req.user;
    if (!user.getRoles) {
      user = await User.findByPk(req.user.id);
    }

    const userRoles = await user.getRoles();
    const isSuperAdmin = userRoles.some((role) => role.name === 'SUPERADMIN');

    if (!isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Superadmin access required',
      });
    }

    next();
  } catch (error) {
    console.error('Superadmin check error:', error);
    res.status(500).json({
      success: false,
      message: 'Authorization check failed',
    });
  }
};

/**
 * Check if user has specific permission
 * @param {string} resource - e.g., 'projects', 'defects'
 * @param {string} action - e.g., 'create', 'read', 'update', 'delete'
 */
const hasPermission = (resource, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Ensure req.user is a Sequelize instance
      let user = req.user;
      if (!user.getRoles) {
        user = await User.findByPk(req.user.id);
      }

      // Get user's roles with permissions
      const userRoles = await user.getRoles({
        include: [
          {
            model: Permission,
            as: 'permissions',
            where: {
              resource,
              action,
            },
            required: false,
          },
        ],
      });

      // Check if any role has the required permission
      const hasAccess = userRoles.some((role) => {
        // SUPERADMIN has all permissions
        if (role.name === 'SUPERADMIN') return true;
        // Check if role has the specific permission
        return role.permissions && role.permissions.length > 0;
      });

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: `Insufficient permissions: ${resource}:${action}`,
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
      });
    }
  };
};

/**
 * Check if user has any of the specified roles
 * @param {...string} roleNames - Role names to check
 */
const hasAnyRole = (...roleNames) => {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Ensure req.user is a Sequelize instance
      let user = req.user;
      if (!user.getRoles) {
        user = await User.findByPk(req.user.id);
      }

      const userRoles = await user.getRoles();
      const hasRole = userRoles.some((role) => roleNames.includes(role.name));

      if (!hasRole) {
        return res.status(403).json({
          success: false,
          message: `Required role: ${roleNames.join(' or ')}`,
        });
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
      });
    }
  };
};

/**
 * Check if user has minimum role level
 * @param {number} minLevel - Minimum role level required
 */
const hasMinimumLevel = (minLevel) => {
  return async (req, res, next) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Ensure req.user is a Sequelize instance
      let user = req.user;
      if (!user.getRoles) {
        user = await User.findByPk(req.user.id);
      }

      const userRoles = await user.getRoles();
      const maxLevel = Math.max(...userRoles.map((role) => role.level), 0);

      if (maxLevel < minLevel) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient role level',
        });
      }

      next();
    } catch (error) {
      console.error('Level check error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
      });
    }
  };
};

module.exports = {
  isSuperAdmin,
  hasPermission,
  hasAnyRole,
  hasMinimumLevel,
};
