import 'reflect-metadata';
import type { INestApplication, NestApplicationOptions } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CsvImporter } from '../csv-import/csv-importer.js';
import { AppModule } from './app.module.js';

export async function createApplication(
  csvPath: string | URL,
  logger?: NestApplicationOptions['logger'],
): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { abortOnError: false, logger });
  try {
    await app.get(CsvImporter).load(csvPath);
    return app;
  } catch (error) {
    await app.close();
    throw error;
  }
}
