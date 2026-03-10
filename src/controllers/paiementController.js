const Paiement = require('../models/Paiement');
const Facture = require('../models/Facture');

// GET /paiements
const getPaiements = async (req, res, next) => {
  try {
    const { facture, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (facture) filter.facture = facture;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [paiements, total] = await Promise.all([
      Paiement.find(filter)
        .populate('facture', 'numero montantTotal montantRestant')
        .populate('enregistrePar', 'nom')
        .skip(skip)
        .limit(parseInt(limit))
        .sort('-datePaiement'),
      Paiement.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { paiements, total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /paiements/:id
const getPaiementById = async (req, res, next) => {
  try {
    const paiement = await Paiement.findById(req.params.id)
      .populate('facture', 'numero montantTotal montantRestant')
      .populate('enregistrePar', 'nom email');
    if (!paiement) return res.status(404).json({ success: false, message: 'Paiement non trouvé' });
    res.json({ success: true, data: { paiement } });
  } catch (error) {
    next(error);
  }
};

// POST /paiements
const createPaiement = async (req, res, next) => {
  try {
    const facture = await Facture.findById(req.body.facture);
    if (!facture) return res.status(404).json({ success: false, message: 'Facture non trouvée' });

    if (facture.statut === 'payee') {
      return res.status(400).json({ success: false, message: 'Cette facture est déjà entièrement payée' });
    }

    if (req.body.montant > facture.montantRestant) {
      return res.status(400).json({
        success: false,
        message: `Le montant (${req.body.montant}) dépasse le reste dû (${facture.montantRestant})`,
      });
    }

    const paiement = await Paiement.create({
      ...req.body,
      enregistrePar: req.user._id,
    });

    // Mettre à jour la facture
    facture.montantPaye += req.body.montant;
    await facture.save();

    res.status(201).json({
      success: true,
      message: 'Paiement enregistré avec succès',
      data: { paiement, factureUpdated: facture },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPaiements, getPaiementById, createPaiement };
