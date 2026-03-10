const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/recouvra_plus_test';

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('POST /api/v1/auth/register', () => {
  it('devrait créer un nouvel utilisateur', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      nom: 'Test User',
      email: 'test@recouvra.com',
      password: 'password123',
      role: 'agent',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.user.email).toBe('test@recouvra.com');
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('devrait rejeter un email en double', async () => {
    await User.create({
      nom: 'Existing User',
      email: 'duplicate@recouvra.com',
      password: 'password123',
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      nom: 'New User',
      email: 'duplicate@recouvra.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('devrait rejeter des données invalides', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      nom: '',
      email: 'invalid-email',
      password: '123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });
});

describe('POST /api/v1/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      nom: 'Login User',
      email: 'login@recouvra.com',
      password: 'password123',
    });
  });

  it('devrait connecter un utilisateur avec des identifiants valides', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'login@recouvra.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
  });

  it('devrait refuser un mauvais mot de passe', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'login@recouvra.com',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('devrait refuser un email inexistant', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'notexist@recouvra.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('GET /api/v1/auth/me', () => {
  it('devrait retourner le profil avec un token valide', async () => {
    const registerRes = await request(app).post('/api/v1/auth/register').send({
      nom: 'Me User',
      email: 'me@recouvra.com',
      password: 'password123',
    });

    const token = registerRes.body.data.token;

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('me@recouvra.com');
  });

  it('devrait refuser sans token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.statusCode).toBe(401);
  });
});
