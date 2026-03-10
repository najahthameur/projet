const express = require('express');
const paiementRouter = express.Router();
const actionRouter = express.Router();

const { getPaiements, getPaiementById, createPaiement } = require('../controllers/paiementController');
const { getActions, getActionById, createAction, updateAction, deleteAction } = require('../controllers/actionController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { paiementSchema, actionSchema, updateActionSchema } = require('../validations/schemas');

/**
 * @swagger
 * tags:
 *   name: Paiements
 *   description: Enregistrement des paiements manuels
 */

/**
 * @swagger
 * /paiements:
 *   get:
 *     summary: Lister les paiements
 *     tags: [Paiements]
 *     parameters:
 *       - in: query
 *         name: facture
 *         schema:
 *           type: string
 *         description: Filtrer par ID facture
 *     responses:
 *       200:
 *         description: Liste des paiements
 */
paiementRouter.get('/', authenticate, getPaiements);
paiementRouter.get('/:id', authenticate, getPaiementById);

/**
 * @swagger
 * /paiements:
 *   post:
 *     summary: Enregistrer un paiement manuel
 *     tags: [Paiements]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Paiement'
 *     responses:
 *       201:
 *         description: Paiement enregistré et facture mise à jour
 */
paiementRouter.post('/', authenticate, validate(paiementSchema), createPaiement);

/**
 * @swagger
 * tags:
 *   name: Actions
 *   description: Suivi des actions de recouvrement
 */

/**
 * @swagger
 * /actions:
 *   get:
 *     summary: Lister les actions de recouvrement
 *     tags: [Actions]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [appel, email, courrier, visite, mise_en_demeure, contentieux]
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [planifiee, en_cours, terminee, annulee]
 *     responses:
 *       200:
 *         description: Liste des actions
 */
actionRouter.get('/', authenticate, getActions);
actionRouter.get('/:id', authenticate, getActionById);

/**
 * @swagger
 * /actions:
 *   post:
 *     summary: Créer une action de recouvrement
 *     tags: [Actions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActionRecouvrement'
 *     responses:
 *       201:
 *         description: Action créée
 */
actionRouter.post('/', authenticate, validate(actionSchema), createAction);
actionRouter.put('/:id', authenticate, validate(updateActionSchema), updateAction);
actionRouter.delete('/:id', authenticate, authorize('admin', 'manager'), deleteAction);

module.exports = { paiementRouter, actionRouter };
