import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';

import type { MovieRepository, ProducerWin } from './interfaces/movie-repository.interface.js';
import type { Movie } from './interfaces/movie.interface.js';

@Injectable()
export class SqliteMovieRepository implements MovieRepository, OnModuleDestroy {
  private readonly db = new DatabaseSync(':memory:');

  constructor() {
    this.db.exec(`
      CREATE TABLE movies (
        id INTEGER PRIMARY KEY,
        year INTEGER NOT NULL,
        title TEXT NOT NULL,
        studios TEXT NOT NULL,
        winner INTEGER NOT NULL CHECK (winner IN (0, 1))
      ) STRICT;

      CREATE TABLE movie_producers (
        movie_id INTEGER NOT NULL REFERENCES movies(id),
        producer TEXT NOT NULL,
        PRIMARY KEY (movie_id, producer)
      ) STRICT;
    `);
  }

  importMovies(movies: readonly Movie[]): void {
    const insertMovie = this.db.prepare(
      'INSERT INTO movies (year, title, studios, winner) VALUES (?, ?, ?, ?)',
    );
    const insertProducer = this.db.prepare(
      'INSERT INTO movie_producers (movie_id, producer) VALUES (?, ?)',
    );

    this.db.exec('BEGIN');
    try {
      for (const movie of movies) {
        const { lastInsertRowid } = insertMovie.run(
          movie.year, movie.title, movie.studios, Number(movie.winner),
        );
        for (const producer of movie.producers) {
          insertProducer.run(lastInsertRowid, producer);
        }
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  *winsInProducerOrder(): IterableIterator<ProducerWin> {
    const rows = this.db.prepare(`
      SELECT credits.producer, movies.year
      FROM movies
      JOIN movie_producers AS credits ON credits.movie_id = movies.id
      WHERE movies.winner = 1
      ORDER BY credits.producer COLLATE BINARY, movies.year, movies.id
    `).iterate();

    for (const row of rows) {
      yield { producer: String(row.producer), year: Number(row.year) };
    }
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
