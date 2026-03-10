const User = require('../models/User');

// GET /users
const getUsers = async (req, res, next) => {
  try {
    const { role, actif, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (actif !== undefined) filter.actif = actif === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(parseInt(limit)).sort('-createdAt'),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { users, total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

// PUT /users/:id
const updateUser = async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body;

    // Seul admin peut changer le rôle
    if (updateData.role && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Seul un admin peut modifier les rôles' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });

    res.json({ success: true, message: 'Utilisateur mis à jour', data: { user } });
  } catch (error) {
    next(error);
  }
};

// DELETE /users/:id (désactivation logique)
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Vous ne pouvez pas supprimer votre propre compte' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { actif: false }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    res.json({ success: true, message: 'Utilisateur désactivé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };
