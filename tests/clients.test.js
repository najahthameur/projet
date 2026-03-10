const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Client = require('../src/models/Client');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/recouvra_plus_test';

let adminToken;

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);

  const res = await request(app).post('/api/v1/auth/register').send({
    nom: 'Admin Test',
    email: 'admin@recouvra.com',
    password: 'password123',
    role: 'admin',
  });
  adminToken = res.body.data.token;
});

afterEach(async () => {
  await Client.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('POST /api/v1/clients', () => {
  it('devrait créer un client valide', async () => {
    const res = await request(app)
      .post('/api/v1/clients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nom: 'SARL Test',
        email: 'contact@sarl-test.com',
        telephone: '+21620000000',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.client.nom).toBe('SARL Test');
  });

  it('devrait rejeter un client sans nom', async () => {
    const res = await request(app)
      .post('/api/v1/clients')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ email: 'no-name@test.com' });

    expect(res.statusCode).toBe(400);
  });

  it('devrait refuser sans authentification', async () => {
    const res = await request(app).post('/api/v1/clients').send({
      nom: 'Test',
      email: 'test@test.com',
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('GET /api/v1/clients', () => {
  beforeEach(async () => {
    await Client.create([
      { nom: 'Client A', email: 'a@test.com', statut: 'actif' },
      { nom: 'Client B', email: 'b@test.com', statut: 'contentieux' },
    ]);
  });

  it('devrait retourner la liste des clients', async () => {
    const res = await request(app)
      .get('/api/v1/clients')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.clients.length).toBeGreaterThanOrEqual(2);
    expect(res.body.data).toHaveProperty('total');
  });

  it('devrait filtrer par statut', async () => {
    const res = await request(app)
      .get('/api/v1/clients?statut=contentieux')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.clients.every((c) => c.statut === 'contentieux')).toBe(true);
  });
});

describe('PUT /api/v1/clients/:id', () => {
  it('devrait mettre à jour un client', async () => {
    const client = await Client.create({ nom: 'Old Name', email: 'old@test.com' });

    const res = await request(app)
      .put(`/api/v1/clients/${client._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nom: 'New Name' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.client.nom).toBe('New Name');
  });
});

describe('DELETE /api/v1/clients/:id', () => {
  it('devrait supprimer un client (admin)', async () => {
    const client = await Client.create({ nom: 'To Delete', email: 'delete@test.com' });

    const res = await request(app)
      .delete(`/api/v1/clients/${client._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
