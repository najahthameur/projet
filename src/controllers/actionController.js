const ActionRecouvrement = require('../models/ActionRecouvrement');

// GET /actions
const getActions = async (req, res, next) => {
  try {
    const { client, type, statut, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (client) filter.client = client;
    if (type) filter.type = type;
    if (statut) filter.statut = statut;
    if (req.user.role === 'agent') filter.agentId = req.user._id;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [actions, total] = await Promise.all([
      ActionRecouvrement.find(filter)
        .populate('client', 'nom email')
        .populate('facture', 'numero montantRestant')
        .populate('agentId', 'nom')
        .skip(skip)
        .limit(parseInt(limit))
        .sort('-dateAction'),
      ActionRecouvrement.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { actions, total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /actions/:id
const getActionById = async (req, res, next) => {
  try {
    const action = await ActionRecouvrement.findById(req.params.id)
      .populate('client', 'nom email telephone')
      .populate('facture', 'numero montantTotal montantRestant')
      .populate('agentId', 'nom email');
    if (!action) return res.status(404).json({ success: false, message: 'Action non trouvée' });
    res.json({ success: true, data: { action } });
  } catch (error) {
    next(error);
  }
};

// POST /actions
const createAction = async (req, res, next) => {
  try {
    const action = await ActionRecouvrement.create({
      ...req.body,
      agentId: req.user._id,
    });
    res.status(201).json({ success: true, message: 'Action enregistrée avec succès', data: { action } });
  } catch (error) {
    next(error);
  }
};

// PUT /actions/:id
const updateAction = async (req, res, next) => {
  try {
    const action = await ActionRecouvrement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!action) return res.status(404).json({ success: false, message: 'Action non trouvée' });
    res.json({ success: true, message: 'Action mise à jour', data: { action } });
  } catch (error) {
    next(error);
  }
};

// DELETE /actions/:id
const deleteAction = async (req, res, next) => {
  try {
    const action = await ActionRecouvrement.findByIdAndDelete(req.params.id);
    if (!action) return res.status(404).json({ success: false, message: 'Action non trouvée' });
    res.json({ success: true, message: 'Action supprimée' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getActions, getActionById, createAction, updateAction, deleteAction };
