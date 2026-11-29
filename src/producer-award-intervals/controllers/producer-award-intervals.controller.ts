import { All, Controller, Get, Header, MethodNotAllowedException } from '@nestjs/common';
import { ProducerAwardIntervalsDto } from '../dto/producer-award-intervals.dto.js';
import { ProducerAwardIntervalsService } from '../services/producer-award-intervals.service.js';

@Controller('producer-award-intervals')
export class ProducerAwardIntervalsController {
  constructor(private readonly service: ProducerAwardIntervalsService) {}

  @Get()
  findExtremes(): ProducerAwardIntervalsDto {
    return new ProducerAwardIntervalsDto(this.service.findExtremes());
  }

  @All()
  @Header('Allow', 'GET, HEAD')
  rejectUnsupportedMethod(): never {
    throw new MethodNotAllowedException();
  }
}
