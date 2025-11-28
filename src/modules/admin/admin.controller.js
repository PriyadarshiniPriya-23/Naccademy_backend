// controllers/adminController.js
const { User, Project, Module, Testcase, ProjectUser, ModuleUser } = require('../../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

class AdminController {
  // User Management
  async getAllUsers(req, res) {
    try {
      const { search, role, page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ];
      }
      if (role) {
        where.role = role;
      }

      const { rows: users, count: total } = await User.findAndCountAll({
        where,
        attributes: { exclude: ['password_hash'] },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      res.json({
        success: true,
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch users' });
    }
  }

  async createUser(req, res) {
    try {
      const { name, email, password, role = 'NON_ENROLLED' } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Name, email, and password are required',
        });
      }

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'Email already exists' });
      }

      const password_hash = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password_hash,
        role,
      });

      const userResponse = user.toJSON();
      delete userResponse.password_hash;

      res.status(201).json({ success: true, data: userResponse });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ success: false, error: 'Failed to create user' });
    }
  }
  // controllers/adminController.js

async updateUser(req, res) {
  try {
    const { id } = req.params;
    const { name, email, role, password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // ✅ Validate role if provided
    if (role && !['ADMIN', 'ENROLLED', 'NON_ENROLLED'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be ADMIN, ENROLLED, or NON_ENROLLED'
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (role) updateData.role = role; // ✅ Allow admin to change roles
    if (password) {
      updateData.password_hash = await bcrypt.hash(password, 10);
    }

    await user.update(updateData);

    const userResponse = user.toJSON();
    delete userResponse.password_hash;

    res.json({ success: true, data: userResponse });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, error: 'Failed to update user' });
  }
}

  async deleteUser(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }

      if (user.role === 'ADMIN') {
        return res.status(403).json({ success: false, error: 'Cannot delete admin user' });
      }

      await user.destroy();
      res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ success: false, error: 'Failed to delete user' });
    }
  }

  async getUserById(req, res) {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id, {
        attributes: { exclude: ['password_hash'] },
        include: [
          { model: Project, as: 'assignedProjects', through: { attributes: [] } },
          { model: Module, as: 'assignedModules', through: { attributes: [] } },
        ],
      });

      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }

      res.json({ success: true, data: user });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch user' });
    }
  }

  // Project Management
  async getAllProjects(req, res) {
    try {
      const { search, page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const where = {};
      if (search) {
        where[Op.or] = [
          { name: { [Op.like]: `%${search}%` } },
          { project_code: { [Op.like]: `%${search}%` } },
        ];
      }

      const { rows: projects, count: total } = await Project.findAndCountAll({
        where,
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['id', 'name', 'email'],
            through: { attributes: [] },
          },
        ],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      res.json({
        success: true,
        projects,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Error fetching projects:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch projects' });
    }
  }

  async createProject(req, res) {
    try {
      const {
        projectName,
        url,
        domain,
        subdomain,
        platform,
        webDevices,
        comment,
      } = req.body;

      if (!projectName) {
        return res.status(400).json({
          success: false,
          error: 'Project name is required',
        });
      }

      // Generate project code
      const prefix = projectName.substring(0, 3).toUpperCase();
      const count = await Project.count();
      const project_code = `${prefix}${String(count + 1).padStart(3, '0')}`;

      const project = await Project.create({
        name: projectName,
        project_code,
        app_url_or_name: url,
        domain,
        subdomain,
        platform,
        web_devices: webDevices,
        comment,
        created_by: req.user.id,
      });

      res.status(201).json({ success: true, data: project });
    } catch (error) {
      console.error('Error creating project:', error);
      res.status(500).json({ success: false, error: 'Failed to create project' });
    }
  }

  async updateProject(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      await project.update(updateData);
      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Error updating project:', error);
      res.status(500).json({ success: false, error: 'Failed to update project' });
    }
  }

  async deleteProject(req, res) {
    try {
      const { id } = req.params;

      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      await project.destroy();
      res.json({ success: true, message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Error deleting project:', error);
      res.status(500).json({ success: false, error: 'Failed to delete project' });
    }
  }

  async getProjectById(req, res) {
    try {
      const { id } = req.params;

      const project = await Project.findByPk(id, {
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['id', 'name', 'email'],
            through: { attributes: [] },
          },
          {
            model: Module,
            as: 'modules',
          },
        ],
      });

      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Error fetching project:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch project' });
    }
  }

  // Project Assignment
  async assignUsersToProject(req, res) {
    try {
      const { projectId } = req.params;
      const { userIds } = req.body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'User IDs array is required',
        });
      }

      const project = await Project.findByPk(projectId);
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      const assignments = userIds.map((userId) => ({
        project_id: projectId,
        user_id: userId,
      }));

      await ProjectUser.bulkCreate(assignments, {
        ignoreDuplicates: true,
      });

      res.json({ success: true, message: 'Users assigned successfully' });
    } catch (error) {
      console.error('Error assigning users:', error);
      res.status(500).json({ success: false, error: 'Failed to assign users' });
    }
  }

  async removeUserFromProject(req, res) {
    try {
      const { projectId, userId } = req.params;

      await ProjectUser.destroy({
        where: { project_id: projectId, user_id: userId },
      });

      res.json({ success: true, message: 'User removed from project' });
    } catch (error) {
      console.error('Error removing user:', error);
      res.status(500).json({ success: false, error: 'Failed to remove user' });
    }
  }

  async getProjectUsers(req, res) {
    try {
      const { projectId } = req.params;

      const project = await Project.findByPk(projectId, {
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['id', 'name', 'email', 'role'],
            through: { attributes: [] },
          },
        ],
      });

      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      res.json({ success: true, data: project.users });
    } catch (error) {
      console.error('Error fetching project users:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch project users' });
    }
  }

  // Module Management
  async getProjectModules(req, res) {
    try {
      const { projectId } = req.params;

      const modules = await Module.findAll({
        where: { project_id: projectId },
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['id', 'name', 'email'],
            through: { attributes: [] },
          },
        ],
        order: [['created_at', 'DESC']],
      });

      res.json({ success: true, data: modules });
    } catch (error) {
      console.error('Error fetching modules:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch modules' });
    }
  }

  async createModules(req, res) {
    try {
      const { projectId } = req.params;
      const { modules } = req.body;

      if (!Array.isArray(modules) || modules.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Modules array is required',
        });
      }

      const project = await Project.findByPk(projectId);
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      const moduleData = modules.map((m) => ({
        name: m.name,
        description: m.description || '',
        project_id: projectId,
        created_by: req.user.id,
      }));

      const createdModules = await Module.bulkCreate(moduleData);
      res.status(201).json({ success: true, data: createdModules });
    } catch (error) {
      console.error('Error creating modules:', error);
      res.status(500).json({ success: false, error: 'Failed to create modules' });
    }
  }

  async updateModule(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const module = await Module.findByPk(id);
      if (!module) {
        return res.status(404).json({ success: false, error: 'Module not found' });
      }

      await module.update(updateData);
      res.json({ success: true, data: module });
    } catch (error) {
      console.error('Error updating module:', error);
      res.status(500).json({ success: false, error: 'Failed to update module' });
    }
  }

  async deleteModule(req, res) {
    try {
      const { id } = req.params;

      const module = await Module.findByPk(id);
      if (!module) {
        return res.status(404).json({ success: false, error: 'Module not found' });
      }

      await module.destroy();
      res.json({ success: true, message: 'Module deleted successfully' });
    } catch (error) {
      console.error('Error deleting module:', error);
      res.status(500).json({ success: false, error: 'Failed to delete module' });
    }
  }

  // Module Assignment
  async assignUsersToModule(req, res) {
    try {
      const { moduleId } = req.params;
      const { userIds } = req.body;

      if (!Array.isArray(userIds) || userIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'User IDs array is required',
        });
      }

      const module = await Module.findByPk(moduleId);
      if (!module) {
        return res.status(404).json({ success: false, error: 'Module not found' });
      }

      const assignments = userIds.map((userId) => ({
        module_id: moduleId,
        user_id: userId,
      }));

      await ModuleUser.bulkCreate(assignments, {
        ignoreDuplicates: true,
      });

      res.json({ success: true, message: 'Users assigned successfully' });
    } catch (error) {
      console.error('Error assigning users:', error);
      res.status(500).json({ success: false, error: 'Failed to assign users' });
    }
  }

  async removeUserFromModule(req, res) {
    try {
      const { moduleId, userId } = req.params;

      await ModuleUser.destroy({
        where: { module_id: moduleId, user_id: userId },
      });

      res.json({ success: true, message: 'User removed from module' });
    } catch (error) {
      console.error('Error removing user:', error);
      res.status(500).json({ success: false, error: 'Failed to remove user' });
    }
  }

  async getModuleUsers(req, res) {
    try {
      const { moduleId } = req.params;

      const module = await Module.findByPk(moduleId, {
        include: [
          {
            model: User,
            as: 'users',
            attributes: ['id', 'name', 'email', 'role'],
            through: { attributes: [] },
          },
        ],
      });

      if (!module) {
        return res.status(404).json({ success: false, error: 'Module not found' });
      }

      res.json({ success: true, data: module.users });
    } catch (error) {
      console.error('Error fetching module users:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch module users' });
    }
  }

  // Test Cases View
  async getProjectTestCases(req, res) {
    try {
      const { projectId } = req.params;

      const testCases = await Testcase.findAll({
        where: { project_id: projectId },
        include: [
          {
            model: Module,
            as: 'module',
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email'],
          },
        ],
        order: [['created_at', 'DESC']],
      });

      res.json({ success: true, data: testCases });
    } catch (error) {
      console.error('Error fetching test cases:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch test cases' });
    }
  }

  async getModuleTestCases(req, res) {
    try {
      const { moduleId } = req.params;

      const testCases = await Testcase.findAll({
        where: { module_id: moduleId },
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email'],
          },
        ],
        order: [['created_at', 'DESC']],
      });

      res.json({ success: true, data: testCases });
    } catch (error) {
      console.error('Error fetching test cases:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch test cases' });
    }
  }

  async getUserTestCases(req, res) {
    try {
      const { userId } = req.params;

      const testCases = await Testcase.findAll({
        where: { created_by: userId },
        include: [
          {
            model: Module,
            as: 'module',
            include: [
              {
                model: Project,
                as: 'project',
              },
            ],
          },
        ],
        order: [['created_at', 'DESC']],
      });

      res.json({ success: true, data: testCases });
    } catch (error) {
      console.error('Error fetching test cases:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch test cases' });
    }
  }

  // Dashboard Stats
  async getDashboardStats(req, res) {
    try {
      const [
        totalUsers,
        totalProjects,
        totalModules,
        totalTestCases,
        enrolledUsers,
        recentProjects,
      ] = await Promise.all([
        User.count(),
        Project.count(),
        Module.count(),
        Testcase.count(),
        User.count({ where: { role: 'ENROLLED' } }),
        Project.findAll({
          limit: 5,
          order: [['created_at', 'DESC']],
          include: [
            {
              model: User,
              as: 'users',
              attributes: ['id'],
              through: { attributes: [] },
            },
          ],
        }),
      ]);

      res.json({
        success: true,
        data: {
          totalUsers,
          totalProjects,
          totalModules,
          totalTestCases,
          enrolledUsers,
          recentProjects,
        },
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch dashboard stats' });
    }
  }
}

module.exports = new AdminController();