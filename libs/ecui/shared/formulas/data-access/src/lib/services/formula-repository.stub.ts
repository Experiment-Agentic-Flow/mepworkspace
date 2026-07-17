import { of } from 'rxjs';
import { FormulaRepository } from './formula-repository';

export class FormulaRepositoryStub {
  static provide() {
    return { provide: FormulaRepository, useFactory: () => new FormulaRepositoryStub() };
  }
  getFormulas() {
    return of([]);
  }
  getById() {
    return of(undefined);
  }
  // TODO: add more as needed
}
