export interface AwardInterval {
  producer: string;
  interval: number;
  previousWin: number;
  followingWin: number;
}

export interface ProducerAwardIntervals {
  min: AwardInterval[];
  max: AwardInterval[];
}
