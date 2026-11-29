import { Module } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { ProducerAwardIntervalsController } from './controllers/producer-award-intervals.controller.js';
import { ProducerAwardIntervalsService } from './services/producer-award-intervals.service.js';

@Module({
  imports: [PersistenceModule],
  controllers: [ProducerAwardIntervalsController],
  providers: [ProducerAwardIntervalsService],
})
export class ProducerAwardIntervalsModule {}
