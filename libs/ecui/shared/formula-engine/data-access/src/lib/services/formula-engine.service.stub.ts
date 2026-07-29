import { of } from 'rxjs';
import { FormulaEngineService } from './formula-engine.service';

export class FormulaEngineServiceStub {
  static provide() {
    return { provide: FormulaEngineService, useFactory: () => new FormulaEngineServiceStub() };
  }
  evaluateFormula() {
    return of(undefined);
  }
  evaluateFormulas() {
    return of([]);
  }
  validateFormula() {
    return of(undefined);
  }
  validateFormulas() {
    return of(undefined);
  }
}
