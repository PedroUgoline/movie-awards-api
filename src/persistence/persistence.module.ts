import { Module } from '@nestjs/common';
import { MOVIE_REPOSITORY } from './interfaces/movie-repository.interface.js';
import { SqliteMovieRepository } from './sqlite-movie.repository.js';

@Module({
  providers: [{ provide: MOVIE_REPOSITORY, useClass: SqliteMovieRepository }],
  exports: [MOVIE_REPOSITORY],
})
export class PersistenceModule {}
