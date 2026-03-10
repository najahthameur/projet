const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/statsController');
const { authenticate, authorize } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Statistiques
 *   description: Tableau de bord et indicateurs
 */

/**
 * @swagger
 * /stats:
 *   get:
 *     summary: Obtenir les statistiques globales
 *     tags: [Statistiques]
 *     responses:
 *       200:
 *         description: Statistiques globales (clients, factures, paiements, taux de recouvrement)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     clients:
 *                       type: object
 *                     factures:
 *                       type: object
 *                     paiements:
 *                       type: object
 *                     actions:
 *                       type: object
 */
router.get('/', authenticate, authorize('admin', 'manager'), getStats);

module.exports = router;
