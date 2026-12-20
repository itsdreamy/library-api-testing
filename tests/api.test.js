const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');

let token;
let bookId;

const testUser = {
  name: 'Syifa',
  email: 'syifa@example.com',
  password: 'Password123',
};

beforeAll(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Authentication System', () => {
  test('TC-AUTH-01: Register with valid data -> 201, response does not have password', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe(testUser.name);
    expect(res.body.email).toBe(testUser.email);
    expect(res.body).toHaveProperty('createdAt');
    expect(res.body).not.toHaveProperty('password');
  });

  test('TC-AUTH-02: Register with duplicate email -> 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Syifa2',
      email: 'syifa@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(409);
  });

  test('TC-AUTH-03: Register with empty required fields -> 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: '',
      password: '',
    });

    expect(res.statusCode).toBe(400);
  });

  test('TC-AUTH-04: Register with too-short password -> 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test',
      email: 'test@example.com',
      password: '123',
    });

    expect(res.statusCode).toBe(400);
  });

  test('TC-AUTH-05: Login with valid credentials -> 200, returns token and user (save token)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: testUser.name,
      email: testUser.email,
    });

    token = res.body.token;
  });

  test('TC-AUTH-06: Login with wrong password -> 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword',
    });

    expect(res.statusCode).toBe(401);
  });

  test('TC-AUTH-07: Login with unregistered email -> 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'none@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('Main Data (Book) CRUD', () => {
  test('TC-CRUD-01: Create valid book with token -> 201 (save bookId)', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Clean Code',
        author: 'Robert C. Martin',
        year: 2008,
        stock: 10,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Clean Code');
    expect(res.body.author).toBe('Robert C. Martin');
    expect(res.body.year).toBe(2008);
    expect(res.body.stock).toBe(10);
    expect(res.body).toHaveProperty('userId');

    bookId = res.body.id;
  });

  test('TC-CRUD-02: Create book without token -> 401', async () => {
    const res = await request(app).post('/api/books').send({
      title: 'Unauthorized Book',
      author: 'No Token',
      year: 2024,
      stock: 1,
    });

    expect(res.statusCode).toBe(401);
  });

  test('TC-CRUD-03: Create book with incomplete data (missing title) -> 400', async () => {
    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        author: 'Robert C. Martin',
        year: 2008,
        stock: 10,
      });

    expect(res.statusCode).toBe(400);
  });

  test('TC-CRUD-04: Read all books -> 200, array', async () => {
    const res = await request(app).get('/api/books');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  test('TC-CRUD-05: Read book detail with valid ID -> 200', async () => {
    const res = await request(app).get(`/api/books/${bookId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(bookId);
    expect(res.body.title).toBe('Clean Code');
  });

  test('TC-CRUD-06: Read book detail with non-existent ID (9999) -> 404', async () => {
    const res = await request(app).get('/api/books/9999');

    expect(res.statusCode).toBe(404);
  });

  test('TC-CRUD-07: Update valid book with token -> 200', async () => {
    const res = await request(app)
      .put(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Clean Code (2nd Edition)',
        stock: 15,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(bookId);
    expect(res.body.title).toBe('Clean Code (2nd Edition)');
    expect(res.body.stock).toBe(15);
  });

  test('TC-CRUD-08: Update non-existent book (9999) -> 404', async () => {
    const res = await request(app)
      .put('/api/books/9999')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Does Not Exist',
      });

    expect(res.statusCode).toBe(404);
  });

  test('TC-CRUD-09: Delete valid book with token -> 200', async () => {
    const res = await request(app)
      .delete(`/api/books/${bookId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ message: 'Book deleted successfully' });
  });

  test('TC-CRUD-10: Delete book without token -> 401', async () => {
    const res = await request(app).delete(`/api/books/${bookId}`);

    expect(res.statusCode).toBe(401);
  });
});
