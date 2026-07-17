import { of } from 'rxjs';
import { RateTableService } from './ratetable.service';

export class RateTableServiceStub {
  static provide() {
    return { provide: RateTableService, useFactory: () => new RateTableServiceStub() };
  }

  getAllRateTables() {
    return of([]);
  }
  getAllRateTableMembers() {
    return of([]);
  }
}
