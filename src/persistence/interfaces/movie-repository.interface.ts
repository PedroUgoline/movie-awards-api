import type { Movie } from './movie.interface.js';

export const MOVIE_REPOSITORY = Symbol('MOVIE_REPOSITORY');

export interface ProducerWin {
  producer: string;
  year: number;
}

export interface MovieRepository {
  importMovies(movies: readonly Movie[]): void;
  winsInProducerOrder(): Iterable<ProducerWin>;
}
