const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Client:
 *       type: object
 *       required:
 *         - nom
 *         - email
 *       properties:
 *         _id:
 *           type: string
 *         nom:
 *           type: string
 *           example: SARL Exemple
 *         email:
 *           type: string
 *           example: contact@exemple.com
 *         telephone:
 *           type: string
 *           example: "+21620000000"
 *         adresse:
 *           type: string
 *         siret:
 *           type: string
 *         statut:
 *           type: string
 *           enum: [actif, inactif, contentieux]
 *         agentAssigne:
 *           type: string
 *           description: ID de l'agent assigné
 */
const clientSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du client est obligatoire'],
      trim: true,
      maxlength: [150, 'Le nom ne peut pas dépasser 150 caractères'],
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format email invalide'],
    },
    telephone: {
      type: String,
      trim: true,
    },
    adresse: {
      type: String,
      trim: true,
    },
    siret: {
      type: String,
      trim: true,
      sparse: true,
    },
    statut: {
      type: String,
      enum: ['actif', 'inactif', 'contentieux'],
      default: 'actif',
    },
    agentAssigne: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: {
      type: String,
      maxlength: [1000, 'Les notes ne peuvent pas dépasser 1000 caractères'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Client', clientSchema);
