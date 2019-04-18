import { InMemoryDbService } from 'angular-in-memory-web-api';

import { CostLibraryDto } from '../models/costlibrary';

export class CostLibraryData implements InMemoryDbService {
  createDb() {
    const costlibraries: CostLibraryDto[] = [
      {
        id: '0',
        name: 'Sample Cost Library'
      }
    ];
    return { costLibraries: costlibraries };
  }
}
