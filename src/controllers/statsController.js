const Facture = require('../models/Facture');
const Client = require('../models/Client');
const Paiement = require('../models/Paiement');
const ActionRecouvrement = require('../models/ActionRecouvrement');

// GET /stats
const getStats = async (req, res, next) => {
  try {
    const [
      totalClients,
      clientsParStatut,
      totalFactures,
      facturesParStatut,
      montants,
      totalPaiements,
      actionsParType,
      actionsParStatut,
    ] = await Promise.all([
      Client.countDocuments(),
      Client.aggregate([{ $group: { _id: '$statut', count: { $sum: 1 } } }]),
      Facture.countDocuments(),
      Facture.aggregate([{ $group: { _id: '$statut', count: { $sum: 1 } } }]),
      Facture.aggregate([
        {
          $group: {
            _id: null,
            totalMontant: { $sum: '$montantTotal' },
            totalPaye: { $sum: '$montantPaye' },
            totalRestant: { $sum: '$montantRestant' },
          },
        },
      ]),
      Paiement.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$montant' },
            count: { $sum: 1 },
          },
        },
      ]),
      ActionRecouvrement.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
      ActionRecouvrement.aggregate([{ $group: { _id: '$statut', count: { $sum: 1 } } }]),
    ]);

    const montantsData = montants[0] || { totalMontant: 0, totalPaye: 0, totalRestant: 0 };
    const paiementsData = totalPaiements[0] || { total: 0, count: 0 };

    const tauxRecouvrement = montantsData.totalMontant > 0
      ? ((montantsData.totalPaye / montantsData.totalMontant) * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        clients: {
          total: totalClients,
          parStatut: clientsParStatut.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        },
        factures: {
          total: totalFactures,
          parStatut: facturesParStatut.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
          montantTotal: montantsData.totalMontant,
          montantPaye: montantsData.totalPaye,
          montantRestant: montantsData.totalRestant,
          tauxRecouvrement: parseFloat(tauxRecouvrement),
        },
        paiements: {
          total: paiementsData.total,
          count: paiementsData.count,
        },
        actions: {
          parType: actionsParType.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
          parStatut: actionsParStatut.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
