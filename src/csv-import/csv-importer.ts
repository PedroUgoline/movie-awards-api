import { Inject, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import { readFile } from 'node:fs/promises';
import {
  MOVIE_REPOSITORY,
  type MovieRepository,
} from '../persistence/interfaces/movie-repository.interface.js';
import type { Movie } from '../persistence/interfaces/movie.interface.js';

const HEADER = ['year', 'title', 'studios', 'producers', 'winner'];

@Injectable()
export class CsvImporter {
  constructor(
    @Inject(MOVIE_REPOSITORY) private readonly repository: MovieRepository,
  ) {}

  async load(path: string | URL): Promise<void> {
    try {
      const content = await readFile(path);
      const [header, ...records]: string[][] = parse(content, {
        bom: true,
        delimiter: ';',
        skip_empty_lines: true,
        trim: true,
      });
      if (header?.length !== HEADER.length || HEADER.some((name, i) => header[i] !== name)) {
        throw new Error(`Cabeçalho esperado: ${HEADER.join(';')}`);
      }

      const movies: Movie[] = [];
      const seenRecords = new Set<string>();
      for (const [index, record] of records.entries()) {
        const [year, title, studios, credits, winner] = record;
        const producers = [...new Set(
          credits.split(/,\s*(?:and\s+)?|\s+and\s+/).map((name) => name.trim()).filter(Boolean),
        )];
        if (!/^\d{4}$/.test(year) || Number(year) === 0 || !title || !studios ||
            producers.length === 0 || (winner !== '' && winner !== 'yes')) {
          throw new Error(`Dados inválidos no registro ${index + 1} após o cabeçalho`);
        }

        const key = JSON.stringify(record);
        if (seenRecords.has(key)) continue;
        seenRecords.add(key);
        movies.push({ year: Number(year), title, studios, producers, winner: winner === 'yes' });
      }
      this.repository.importMovies(movies);
    } catch (cause) {
      throw new Error(`Falha ao importar o CSV de filmes (${path})`, { cause });
    }
  }
}
