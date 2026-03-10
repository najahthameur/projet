const Client = require('../models/Client');

// GET /clients
const getClients = async (req, res, next) => {
  try {
    const { statut, agentAssigne, search, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (statut) filter.statut = statut;
    if (agentAssigne) filter.agentAssigne = agentAssigne;
    if (search) filter.$or = [
      { nom: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    // Les agents ne voient que leurs clients
    if (req.user.role === 'agent') filter.agentAssigne = req.user._id;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [clients, total] = await Promise.all([
      Client.find(filter).populate('agentAssigne', 'nom email').skip(skip).limit(parseInt(limit)).sort('-createdAt'),
      Client.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { clients, total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /clients/:id
const getClientById = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id).populate('agentAssigne', 'nom email');
    if (!client) return res.status(404).json({ success: false, message: 'Client non trouvé' });
    res.json({ success: true, data: { client } });
  } catch (error) {
    next(error);
  }
};

// POST /clients
const createClient = async (req, res, next) => {
  try {
    if (!req.body.agentAssigne && req.user.role === 'agent') {
      req.body.agentAssigne = req.user._id;
    }
    const client = await Client.create(req.body);
    res.status(201).json({ success: true, message: 'Client créé avec succès', data: { client } });
  } catch (error) {
    next(error);
  }
};

// PUT /clients/:id
const updateClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('agentAssigne', 'nom email');
    if (!client) return res.status(404).json({ success: false, message: 'Client non trouvé' });
    res.json({ success: true, message: 'Client mis à jour', data: { client } });
  } catch (error) {
    next(error);
  }
};

// DELETE /clients/:id
const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ success: false, message: 'Client non trouvé' });
    res.json({ success: true, message: 'Client supprimé' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getClients, getClientById, createClient, updateClient, deleteClient };
