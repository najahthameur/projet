const Facture = require('../models/Facture');

// GET /factures
const getFactures = async (req, res, next) => {
  try {
    const { statut, client, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (statut) filter.statut = statut;
    if (client) filter.client = client;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [factures, total] = await Promise.all([
      Facture.find(filter)
        .populate('client', 'nom email')
        .skip(skip)
        .limit(parseInt(limit))
        .sort('-createdAt'),
      Facture.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { factures, total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /factures/:id
const getFactureById = async (req, res, next) => {
  try {
    const facture = await Facture.findById(req.params.id).populate('client', 'nom email telephone');
    if (!facture) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, data: { facture } });
  } catch (error) {
    next(error);
  }
};

// POST /factures
const createFacture = async (req, res, next) => {
  try {
    const facture = await Facture.create(req.body);
    res.status(201).json({ success: true, message: 'Facture créée avec succès', data: { facture } });
  } catch (error) {
    next(error);
  }
};

// PUT /factures/:id
const updateFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!facture) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, message: 'Facture mise à jour', data: { facture } });
  } catch (error) {
    next(error);
  }
};

// PATCH /factures/:id/statut
const updateStatutFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findByIdAndUpdate(
      req.params.id,
      { statut: req.body.statut },
      { new: true }
    );
    if (!facture) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, message: 'Statut mis à jour', data: { facture } });
  } catch (error) {
    next(error);
  }
};

// DELETE /factures/:id
const deleteFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findByIdAndDelete(req.params.id);
    if (!facture) return res.status(404).json({ success: false, message: 'Facture non trouvée' });
    res.json({ success: true, message: 'Facture supprimée' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getFactures, getFactureById, createFacture, updateFacture, updateStatutFacture, deleteFacture };
