import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import supertest from 'supertest';
import { DataSource } from 'typeorm';
import { DeleteEventEntity } from '../src/database/entities/delete-event.entity';
import { StatsModule } from '../src/modules/stats/stats.module';

describe('Estadísticas de eventos (e2e)', () => {
  let app: INestApplication;
  let request: ReturnType<typeof supertest>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          autoLoadEntities: true,
          synchronize: true,
        }),
        StatsModule,
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
    request = supertest(app.getHttpServer() as Parameters<typeof supertest>[0]);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('cuenta las cuatro operaciones, incluso con la base vacía', async () => {
    await request
      .get('/stats')
      .expect(200, { create: 0, update: 0, delete: 0, query: 0, total: 0 });

    for (const action of ['CREATE', 'UPDATE', 'QUERY', 'QUERY']) {
      await request
        .post('/events')
        .send({
          source: 'crud-bicicletas',
          entity: 'bicicleta',
          action,
          title: 'Evento de prueba',
        })
        .expect(201, { ok: true });
    }

    // Este registro aísla la prueba del defecto de DELETE en la rama base.
    await app.get(DataSource).getRepository(DeleteEventEntity).insert({
      action: 'DELETE',
      source: 'crud-bicicletas',
      entity: 'bicicleta',
      title: 'Bicicleta eliminada',
    });

    await request
      .get('/stats')
      .expect(200, { create: 1, update: 1, delete: 1, query: 2, total: 5 });
  });
});
