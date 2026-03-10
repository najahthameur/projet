const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Facture:
 *       type: object
 *       required:
 *         - numero
 *         - client
 *         - montantTotal
 *         - dateEcheance
 *       properties:
 *         _id:
 *           type: string
 *         numero:
 *           type: string
 *           example: FAC-2024-001
 *         client:
 *           type: string
 *           description: ID du client
 *         montantTotal:
 *           type: number
 *           example: 1500.00
 *         montantPaye:
 *           type: number
 *           example: 500.00
 *         montantRestant:
 *           type: number
 *           example: 1000.00
 *         statut:
 *           type: string
 *           enum: [en_attente, partiellement_payee, payee, en_retard, contentieux]
 *         dateEmission:
 *           type: string
 *           format: date
 *         dateEcheance:
 *           type: string
 *           format: date
 */
const factureSchema = new mongoose.Schema(
  {
    numero: {
      type: String,
      required: [true, 'Le numéro de facture est obligatoire'],
      unique: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Le client est obligatoire'],
    },
    montantTotal: {
      type: Number,
      required: [true, 'Le montant total est obligatoire'],
      min: [0, 'Le montant ne peut pas être négatif'],
    },
    montantPaye: {
      type: Number,
      default: 0,
      min: [0, 'Le montant payé ne peut pas être négatif'],
    },
    montantRestant: {
      type: Number,
      default: function () {
        return this.montantTotal;
      },
    },
    statut: {
      type: String,
      enum: ['en_attente', 'partiellement_payee', 'payee', 'en_retard', 'contentieux'],
      default: 'en_attente',
    },
    dateEmission: {
      type: Date,
      default: Date.now,
    },
    dateEcheance: {
      type: Date,
      required: [true, "La date d'échéance est obligatoire"],
    },
    description: {
      type: String,
      trim: true,
    },
    devise: {
      type: String,
      default: 'TND',
      uppercase: true,
    },
  },
  { timestamps: true }
);

// Recalcule le montant restant et le statut automatiquement
factureSchema.pre('save', function (next) {
  this.montantRestant = this.montantTotal - this.montantPaye;

  if (this.montantRestant <= 0) {
    this.statut = 'payee';
  } else if (this.montantPaye > 0) {
    this.statut = 'partiellement_payee';
  } else if (new Date() > this.dateEcheance && this.statut === 'en_attente') {
    this.statut = 'en_retard';
  }

  next();
});

module.exports = mongoose.model('Facture', factureSchema);
