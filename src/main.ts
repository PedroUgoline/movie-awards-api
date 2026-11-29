import { createApplication } from './app/create-application.js';

const csvPath = process.env.MOVIE_CSV_PATH ?? new URL('../data/Movielist.csv', import.meta.url);
const port = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT deve ser um número inteiro entre 1 e 65535');
}

const app = await createApplication(csvPath);
try {
  app.enableShutdownHooks();
  await app.listen(port);
} catch (error) {
  await app.close();
  throw error;
}
