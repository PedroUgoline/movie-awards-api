import { Module } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { CsvImporter } from './csv-importer.js';

@Module({
  imports: [PersistenceModule],
  providers: [CsvImporter],
  exports: [CsvImporter],
})
export class CsvImportModule {}
