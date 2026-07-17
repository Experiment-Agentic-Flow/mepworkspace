import { of } from 'rxjs';
import { BlendedRateTableService } from './blendedRateTable.service';

export class BlendedRateTableServiceStub {
  static provide() {
    return { provide: BlendedRateTableService, useFactory: () => new BlendedRateTableServiceStub() };
  }

  getAllBlendedRateTables() {
    return of([]);
  }
}
