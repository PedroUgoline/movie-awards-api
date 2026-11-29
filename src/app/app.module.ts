import { Module } from '@nestjs/common';
import { CsvImportModule } from '../csv-import/csv-import.module.js';
import { ProducerAwardIntervalsModule } from '../producer-award-intervals/producer-award-intervals.module.js';

@Module({
  imports: [CsvImportModule, ProducerAwardIntervalsModule],
})
export class AppModule {}
