import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('TimeOff API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('syncs balances from HCM batch', async () => {
    return request(app.getHttpServer())
      .post('/balances/sync')
      .send({
        balances: [
          { employeeId: 'emp-1', locationId: 'us', availableDays: 10 },
          { employeeId: 'emp-2', locationId: 'uk', availableDays: 15 },
        ],
      })
      .expect(201)
      .expect({ synced: 2 });
  });

  it('returns synced balance', async () => {
    const response = await request(app.getHttpServer())
      .get('/balances/emp-1/us')
      .expect(200);

    expect(response.body.employeeId).toBe('emp-1');
    expect(response.body.locationId).toBe('us');
    expect(response.body.availableDays).toBe(10);
  });

  it('approves request when local and HCM balances are valid', async () => {
    const response = await request(app.getHttpServer())
      .post('/requests')
      .send({ employeeId: 'emp-1', locationId: 'us', requestedDays: 2 })
      .expect(201);

    expect(response.body.status).toBe('APPROVED');
    expect(response.body.requestedDays).toBe(2);

    await request(app.getHttpServer())
      .get('/balances/emp-1/us')
      .expect(200)
      .expect((res) => {
        expect(res.body.availableDays).toBe(8);
      });
  });

  it('rejects when local balance is insufficient', async () => {
    await request(app.getHttpServer())
      .post('/requests')
      .send({ employeeId: 'emp-1', locationId: 'us', requestedDays: 100 })
      .expect(422);
  });

  it('rejects when dimensions are invalid in HCM', async () => {
    await request(app.getHttpServer())
      .post('/requests')
      .send({ employeeId: 'missing-employee', locationId: 'us', requestedDays: 1 })
      .expect(404);
  });

  it('handles external HCM balance changes via mock endpoint', async () => {
    await request(app.getHttpServer())
      .post('/mock-hcm/balance')
      .send({ employeeId: 'emp-1', locationId: 'us', availableDays: 1 })
      .expect(201);

    await request(app.getHttpServer())
      .post('/requests')
      .send({ employeeId: 'emp-1', locationId: 'us', requestedDays: 2 })
      .expect(400);
  });
});
