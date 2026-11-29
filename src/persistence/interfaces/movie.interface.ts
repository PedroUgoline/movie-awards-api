export interface Movie {
  year: number;
  title: string;
  studios: string;
  producers: readonly string[];
  winner: boolean;
}
