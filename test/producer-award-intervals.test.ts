import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { createApplication } from '../src/app/create-application.js';

const route = '/producer-award-intervals';

async function writeCsv(t: TestContext, records: string[]): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), 'razzie-awards-'));
  t.after(() => rm(directory, { recursive: true }));
  const path = join(directory, 'movies.csv');
  await writeFile(path, ['year;title;studios;producers;winner', ...records].join('\n'));
  return path;
}

async function startApplication(t: TestContext, path: string | URL): Promise<URL> {
  const app = await createApplication(path, false);
  t.after(() => app.close());
  await app.listen(0, '127.0.0.1');
  return new URL(route, await app.getUrl());
}

async function requestIntervals(t: TestContext, path: string | URL): Promise<unknown> {
  const response = await fetch(await startApplication(t, path));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^application\/json\b/);
  return response.json();
}

test('retorna os extremos calculados à mão para o CSV original', async (t) => {
  const path = new URL('../../data/Movielist.csv', import.meta.url);
  assert.deepEqual(await requestIntervals(t, path), {
    min: [{ producer: 'Joel Silver', interval: 1, previousWin: 1990, followingWin: 1991 }],
    max: [{ producer: 'Matthew Vaughn', interval: 13, previousWin: 2002, followingWin: 2015 }],
  });
});

test('retorna todos os empates e considera apenas pares consecutivos de vitórias', async (t) => {
  const path = await writeCsv(t, [
    '1992;Filme G;Estúdio;Bia;yes',
    '1982;"Filme; C";Estúdio;Ana, Bia, and Eva;yes',
    '1981;Filme B;Estúdio;Ana;',
    '1980;Filme A;Estúdio;Ana, Bia and Dora;yes',
    '1991;Filme F;Estúdio;Caio;yes',
    '1984;Filme D;Estúdio;Ana;yes',
    '1981;Filme E;Estúdio;Caio;yes',
  ]);

  assert.deepEqual(await requestIntervals(t, path), {
    min: [
      { producer: 'Ana', interval: 2, previousWin: 1980, followingWin: 1982 },
      { producer: 'Ana', interval: 2, previousWin: 1982, followingWin: 1984 },
      { producer: 'Bia', interval: 2, previousWin: 1980, followingWin: 1982 },
    ],
    max: [
      { producer: 'Bia', interval: 10, previousWin: 1982, followingWin: 1992 },
      { producer: 'Caio', interval: 10, previousWin: 1981, followingWin: 1991 },
    ],
  });
});

test('duas vitórias distintas no mesmo ano formam um intervalo de zero', async (t) => {
  const path = await writeCsv(t, [
    '2015;Filme A;Estúdio;Ana and Ana;yes',
    '2015;Filme B;Estúdio;Ana;yes',
    '2016;Filme C;Estúdio;Bia;yes',
  ]);
  const interval = { producer: 'Ana', interval: 0, previousWin: 2015, followingWin: 2015 };
  assert.deepEqual(await requestIntervals(t, path), { min: [interval], max: [interval] });
});

test('retorna listas vazias quando nenhum produtor tem duas vitórias com o mesmo crédito', async (t) => {
  const path = await writeCsv(t, [
    '2008;Filme A;Estúdio;Michael DeLuca;yes',
    '2015;Filme B;Estúdio;Michael De Luca;yes',
    '2017;Filme C;Estúdio;Michael De Luca;',
  ]);
  assert.deepEqual(await requestIntervals(t, path), { min: [], max: [] });
});

test('rejeita a inicialização se o CSV contiver um valor inválido em winner', async (t) => {
  const path = await writeCsv(t, ['2015;Filme A;Estúdio;Ana;maybe']);
  await assert.rejects(createApplication(path, false), (error: unknown) => {
    assert.ok(error instanceof Error);
    assert.match(error.message, /Falha ao importar o CSV de filmes/);
    assert.ok(error.cause instanceof Error);
    assert.equal(error.cause.message, 'Dados inválidos no registro 1 após o cabeçalho');
    return true;
  });
});

test('ignora uma linha de vencedor repetida integralmente', async (t) => {
  const path = await writeCsv(t, [
    '1980;Filme A;Estúdio;Ana and Bia;yes',
    '1983;Filme B;Estúdio;Ana;yes',
    '1980;Filme A;Estúdio;Ana and Bia;yes',
  ]);
  const interval = { producer: 'Ana', interval: 3, previousWin: 1980, followingWin: 1983 };
  assert.deepEqual(await requestIntervals(t, path), { min: [interval], max: [interval] });
});

test('distingue método não permitido de recurso inexistente', async (t) => {
  const path = await writeCsv(t, ['2015;Filme A;Estúdio;Ana;yes']);
  const url = await startApplication(t, path);
  const head = await fetch(url, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');

  const missing = await fetch(new URL('/rota-inexistente', url));
  assert.equal(missing.status, 404);

  const post = await fetch(url, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
});
