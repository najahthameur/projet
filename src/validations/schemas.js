const Joi = require('joi');

// Auth
const registerSchema = Joi.object({
  nom: Joi.string().max(100).required().messages({
    'string.empty': 'Le nom est obligatoire',
    'any.required': 'Le nom est obligatoire',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Format email invalide',
    'any.required': "L'email est obligatoire",
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Le mot de passe doit avoir au moins 6 caractères',
    'any.required': 'Le mot de passe est obligatoire',
  }),
  role: Joi.string().valid('agent', 'manager', 'admin').default('agent'),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Clients
const clientSchema = Joi.object({
  nom: Joi.string().max(150).required(),
  email: Joi.string().email().required(),
  telephone: Joi.string().optional().allow(''),
  adresse: Joi.string().optional().allow(''),
  siret: Joi.string().optional().allow(''),
  statut: Joi.string().valid('actif', 'inactif', 'contentieux').default('actif'),
  agentAssigne: Joi.string().hex().length(24).optional(),
  notes: Joi.string().max(1000).optional().allow(''),
});

const updateClientSchema = clientSchema.fork(
  ['nom', 'email'],
  (schema) => schema.optional()
);

// Factures
const factureSchema = Joi.object({
  numero: Joi.string().required(),
  client: Joi.string().hex().length(24).required(),
  montantTotal: Joi.number().positive().required(),
  dateEcheance: Joi.date().required(),
  dateEmission: Joi.date().optional(),
  description: Joi.string().optional().allow(''),
  devise: Joi.string().uppercase().default('TND'),
});

const updateFactureSchema = factureSchema.fork(
  ['numero', 'client', 'montantTotal', 'dateEcheance'],
  (schema) => schema.optional()
);

const updateStatutFactureSchema = Joi.object({
  statut: Joi.string()
    .valid('en_attente', 'partiellement_payee', 'payee', 'en_retard', 'contentieux')
    .required(),
});

// Paiements
const paiementSchema = Joi.object({
  facture: Joi.string().hex().length(24).required(),
  montant: Joi.number().positive().required(),
  modePaiement: Joi.string().valid('virement', 'cheque', 'especes', 'autre').required(),
  reference: Joi.string().optional().allow(''),
  datePaiement: Joi.date().optional(),
  notes: Joi.string().max(500).optional().allow(''),
});

// Actions de recouvrement
const actionSchema = Joi.object({
  client: Joi.string().hex().length(24).required(),
  facture: Joi.string().hex().length(24).optional(),
  type: Joi.string()
    .valid('appel', 'email', 'courrier', 'visite', 'mise_en_demeure', 'contentieux')
    .required(),
  statut: Joi.string().valid('planifiee', 'en_cours', 'terminee', 'annulee').default('planifiee'),
  description: Joi.string().max(2000).required(),
  resultat: Joi.string().max(1000).optional().allow(''),
  dateAction: Joi.date().optional(),
  dateProchainContact: Joi.date().optional(),
});

const updateActionSchema = actionSchema.fork(
  ['client', 'type', 'description'],
  (schema) => schema.optional()
);

module.exports = {
  registerSchema,
  loginSchema,
  clientSchema,
  updateClientSchema,
  factureSchema,
  updateFactureSchema,
  updateStatutFactureSchema,
  paiementSchema,
  actionSchema,
  updateActionSchema,
};
