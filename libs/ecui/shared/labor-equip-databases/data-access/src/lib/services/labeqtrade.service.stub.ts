import { of } from 'rxjs';
import { LabEqTradeService } from './labeqtrade.service';

export class LabEqTradeServiceStub {
  static provide() {
    return { provide: LabEqTradeService, useFactory: () => new LabEqTradeServiceStub() };
  }

  getAllTrades() {
    return of([]);
  }
}
