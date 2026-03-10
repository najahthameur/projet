const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Paiement:
 *       type: object
 *       required:
 *         - facture
 *         - montant
 *         - modePaiement
 *       properties:
 *         _id:
 *           type: string
 *         facture:
 *           type: string
 *           description: ID de la facture
 *         montant:
 *           type: number
 *           example: 500.00
 *         modePaiement:
 *           type: string
 *           enum: [virement, cheque, especes, autre]
 *         reference:
 *           type: string
 *           example: VIR-2024-001
 *         datePaiement:
 *           type: string
 *           format: date
 *         enregistrePar:
 *           type: string
 *           description: ID de l'utilisateur
 */
const paiementSchema = new mongoose.Schema(
  {
    facture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facture',
      required: [true, 'La facture est obligatoire'],
    },
    montant: {
      type: Number,
      required: [true, 'Le montant est obligatoire'],
      min: [0.01, 'Le montant doit être positif'],
    },
    modePaiement: {
      type: String,
      enum: ['virement', 'cheque', 'especes', 'autre'],
      required: [true, 'Le mode de paiement est obligatoire'],
    },
    reference: {
      type: String,
      trim: true,
    },
    datePaiement: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Les notes ne peuvent pas dépasser 500 caractères'],
    },
    enregistrePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Paiement', paiementSchema);
