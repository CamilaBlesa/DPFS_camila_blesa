const db = require('../../../database/models');

const usersApiController = {
  // GET /api/users
  async list(req, res) {
    try {
      const users = await db.User.findAll({
        attributes: ['id', 'firstName', 'lastName', 'email'],
        order: [['id', 'ASC']],
      });

      const payload = users.map((u) => ({
        id: u.id,
        name: `${u.firstName} ${u.lastName}`.trim(),
        email: u.email,
        detail: `/api/users/${u.id}`,
      }));

      return res.status(200).json({
        count: payload.length,
        users: payload,
      });
    } catch (error) {
      return res.status(500).json({ error: 'No se pudo consultar la lista de usuarios en la base de datos.' });
    }
  },

  // GET /api/users/:id
  async detail(req, res) {
    try {
      const id = Number(req.params.id);
      const user = await db.User.findByPk(id, {
        attributes: ['id', 'firstName', 'lastName', 'email', 'avatar', 'created_at'],
        include: ['role'],
      });

      if (!user) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
      }

      return res.status(200).json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatar: user.avatar,
        avatarUrl: `/images/users/${user.avatar || 'default-avatar.svg'}`,
        role: user.role?.name || 'customer',
        createdAt: user.created_at,
      });
    } catch (error) {
      return res.status(500).json({ error: 'No se pudo consultar el detalle del usuario.' });
    }
  },
};

module.exports = usersApiController;
