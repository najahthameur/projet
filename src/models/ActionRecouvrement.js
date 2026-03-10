const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     ActionRecouvrement:
 *       type: object
 *       required:
 *         - client
 *         - type
 *         - description
 *       properties:
 *         _id:
 *           type: string
 *         client:
 *           type: string
 *           description: ID du client
 *         facture:
 *           type: string
 *           description: ID de la facture (optionnel)
 *         type:
 *           type: string
 *           enum: [appel, email, courrier, visite, mise_en_demeure, contentieux]
 *         statut:
 *           type: string
 *           enum: [planifiee, en_cours, terminee, annulee]
 *         description:
 *           type: string
 *         resultat:
 *           type: string
 *         dateAction:
 *           type: string
 *           format: date-time
 *         dateProchainContact:
 *           type: string
 *           format: date-time
 *         agentId:
 *           type: string
 */
const actionRecouvrementSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Le client est obligatoire'],
    },
    facture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Facture',
    },
    type: {
      type: String,
      enum: ['appel', 'email', 'courrier', 'visite', 'mise_en_demeure', 'contentieux'],
      required: [true, "Le type d'action est obligatoire"],
    },
    statut: {
      type: String,
      enum: ['planifiee', 'en_cours', 'terminee', 'annulee'],
      default: 'planifiee',
    },
    description: {
      type: String,
      required: [true, 'La description est obligatoire'],
      trim: true,
      maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères'],
    },
    resultat: {
      type: String,
      trim: true,
      maxlength: [1000, 'Le résultat ne peut pas dépasser 1000 caractères'],
    },
    dateAction: {
      type: Date,
      default: Date.now,
    },
    dateProchainContact: {
      type: Date,
    },
    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ActionRecouvrement', actionRecouvrementSchema);
