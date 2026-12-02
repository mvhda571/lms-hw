import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';

describe('Review authorization (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    process.env.DATABASE_PATH = ':memory:';
    process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
    process.env.ADMIN_EMAIL = 'admin@example.test';
    process.env.ADMIN_PASSWORD = 'admin-password-for-tests';
    const { AppModule } = await import('../src/app.module.js');

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    const adminLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      })
      .expect(200);
    adminToken = adminLogin.body.accessToken;

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email: 'reader@example.test', password: 'reader-password' })
      .expect(201);
    const userLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'reader@example.test',
        password: 'reader-password',
      })
      .expect(200);
    userToken = userLogin.body.accessToken;
  }, 30_000);

  afterAll(async () => {
    await app.close();
    delete process.env.DATABASE_PATH;
    delete process.env.JWT_SECRET;
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });

  it('allows public listing and enforces the requested review permissions', async () => {
    await request(app.getHttpServer()).get('/api/review').expect(200);

    await request(app.getHttpServer())
      .post('/api/review')
      .send({ text: 'Unauthenticated', rating: 5, bookId: 1 })
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/review')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ text: 'Invalid rating', rating: 6, bookId: 1 })
      .expect(400);

    const book = await request(app.getHttpServer())
      .post('/api/books')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Test book', author: 'Test author' })
      .expect(201);
    const review = await request(app.getHttpServer())
      .post('/api/review')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ text: 'A good book', rating: 5, bookId: book.body.id })
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/review')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].book.id).toBe(book.body.id);
        expect(body[0].rating).toBe(5);
      });

    await request(app.getHttpServer())
      .delete(`/api/review/${review.body.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/api/review/${review.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});
