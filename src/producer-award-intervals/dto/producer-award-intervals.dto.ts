import type {
  AwardInterval,
  ProducerAwardIntervals,
} from '../interfaces/producer-award-intervals.interface.js';

class AwardIntervalDto {
  constructor(
    readonly producer: string,
    readonly interval: number,
    readonly previousWin: number,
    readonly followingWin: number,
  ) {}
}

export class ProducerAwardIntervalsDto {
  readonly min: AwardIntervalDto[];
  readonly max: AwardIntervalDto[];

  constructor({ min, max }: ProducerAwardIntervals) {
    const toDto = ({ producer, interval, previousWin, followingWin }: AwardInterval) =>
      new AwardIntervalDto(producer, interval, previousWin, followingWin);

    this.min = min.map(toDto);
    this.max = max.map(toDto);
  }
}
