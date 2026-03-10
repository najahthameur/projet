const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Client = require('../src/models/Client');
const Facture = require('../src/models/Facture');
const Paiement = require('../src/models/Paiement');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/recouvra_plus_test';

let token;
let testClient;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);

  const res = await request(app).post('/api/v1/auth/register').send({
    nom: 'Manager Test',
    email: 'manager@recouvra.com',
    password: 'password123',
    role: 'manager',
  });
  token = res.body.data.token;

  testClient = await Client.create({ nom: 'Client Factures', email: 'cf@test.com' });
});

afterEach(async () => {
  await Facture.deleteMany({});
  await Paiement.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Client.deleteMany({});
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('POST /api/v1/factures', () => {
  it('devrait créer une facture', async () => {
    const res = await request(app)
      .post('/api/v1/factures')
      .set('Authorization', `Bearer ${token}`)
      .send({
        numero: 'FAC-2024-001',
        client: testClient._id.toString(),
        montantTotal: 1500,
        dateEcheance: '2024-12-31',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.facture.numero).toBe('FAC-2024-001');
    expect(res.body.data.facture.montantRestant).toBe(1500);
  });

  it('devrait rejeter un montant négatif', async () => {
    const res = await request(app)
      .post('/api/v1/factures')
      .set('Authorization', `Bearer ${token}`)
      .send({
        numero: 'FAC-2024-002',
        client: testClient._id.toString(),
        montantTotal: -100,
        dateEcheance: '2024-12-31',
      });

    expect(res.statusCode).toBe(400);
  });
});

describe('PATCH /api/v1/factures/:id/statut', () => {
  it('devrait changer le statut d\'une facture', async () => {
    const facture = await Facture.create({
      numero: 'FAC-STATUT',
      client: testClient._id,
      montantTotal: 500,
      dateEcheance: new Date('2024-12-31'),
    });

    const res = await request(app)
      .patch(`/api/v1/factures/${facture._id}/statut`)
      .set('Authorization', `Bearer ${token}`)
      .send({ statut: 'contentieux' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.facture.statut).toBe('contentieux');
  });
});

describe('POST /api/v1/paiements', () => {
  it('devrait enregistrer un paiement et mettre à jour la facture', async () => {
    const facture = await Facture.create({
      numero: 'FAC-PAY-001',
      client: testClient._id,
      montantTotal: 1000,
      dateEcheance: new Date('2025-12-31'),
    });

    const res = await request(app)
      .post('/api/v1/paiements')
      .set('Authorization', `Bearer ${token}`)
      .send({
        facture: facture._id.toString(),
        montant: 400,
        modePaiement: 'virement',
        reference: 'VIR-001',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.paiement.montant).toBe(400);
    expect(res.body.data.factureUpdated.montantPaye).toBe(400);
  });

  it('devrait refuser un paiement supérieur au reste dû', async () => {
    const facture = await Facture.create({
      numero: 'FAC-PAY-002',
      client: testClient._id,
      montantTotal: 200,
      dateEcheance: new Date('2025-12-31'),
    });

    const res = await request(app)
      .post('/api/v1/paiements')
      .set('Authorization', `Bearer ${token}`)
      .send({
        facture: facture._id.toString(),
        montant: 9999,
        modePaiement: 'especes',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
