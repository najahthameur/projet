const express = require('express');
const router = express.Router();
const {
  getFactures, getFactureById, createFacture, updateFacture, updateStatutFacture, deleteFacture,
} = require('../controllers/factureController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { factureSchema, updateFactureSchema, updateStatutFactureSchema } = require('../validations/schemas');

/**
 * @swagger
 * tags:
 *   name: Factures
 *   description: Gestion des factures impayées
 */

/**
 * @swagger
 * /factures:
 *   get:
 *     summary: Lister les factures
 *     tags: [Factures]
 *     parameters:
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [en_attente, partiellement_payee, payee, en_retard, contentieux]
 *       - in: query
 *         name: client
 *         schema:
 *           type: string
 *         description: Filtrer par ID client
 *     responses:
 *       200:
 *         description: Liste des factures
 */
router.get('/', authenticate, getFactures);
router.get('/:id', authenticate, getFactureById);

/**
 * @swagger
 * /factures:
 *   post:
 *     summary: Créer une facture
 *     tags: [Factures]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Facture'
 *     responses:
 *       201:
 *         description: Facture créée
 */
router.post('/', authenticate, validate(factureSchema), createFacture);
router.put('/:id', authenticate, validate(updateFactureSchema), updateFacture);

/**
 * @swagger
 * /factures/{id}/statut:
 *   patch:
 *     summary: Mettre à jour le statut d'une facture
 *     tags: [Factures]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               statut:
 *                 type: string
 *                 enum: [en_attente, partiellement_payee, payee, en_retard, contentieux]
 *     responses:
 *       200:
 *         description: Statut mis à jour
 */
router.patch('/:id/statut', authenticate, validate(updateStatutFactureSchema), updateStatutFacture);
router.delete('/:id', authenticate, authorize('admin', 'manager'), deleteFacture);

module.exports = router;
