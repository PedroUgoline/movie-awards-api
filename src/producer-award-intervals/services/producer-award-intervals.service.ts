import { Inject, Injectable } from '@nestjs/common';
import {
  MOVIE_REPOSITORY,
  type MovieRepository,
  type ProducerWin,
} from '../../persistence/interfaces/movie-repository.interface.js';
import type {
  AwardInterval,
  ProducerAwardIntervals,
} from '../interfaces/producer-award-intervals.interface.js';

@Injectable()
export class ProducerAwardIntervalsService {
  constructor(
    @Inject(MOVIE_REPOSITORY) private readonly repository: MovieRepository,
  ) {}

  findExtremes(): ProducerAwardIntervals {
    let previous: ProducerWin | undefined;
    let min = Infinity;
    let max = -Infinity;
    const result: ProducerAwardIntervals = { min: [], max: [] };

    for (const win of this.repository.winsInProducerOrder()) {
      if (previous?.producer === win.producer) {
        const interval = win.year - previous.year;
        const item: AwardInterval = {
          producer: win.producer,
          interval,
          previousWin: previous.year,
          followingWin: win.year,
        };
        if (interval < min) {
          min = interval;
          result.min = [];
        }
        if (interval > max) {
          max = interval;
          result.max = [];
        }
        if (interval === min) result.min.push(item);
        if (interval === max) result.max.push(item);
      }
      previous = win;
    }

    return result;
  }
}
