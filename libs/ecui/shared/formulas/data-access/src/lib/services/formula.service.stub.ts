import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';
import { FormulaService } from './formula.service';


export class FormulaServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: FormulaService, useFactory: () => new FormulaServiceStub() };
  }

  getFormulas() {
    return of([]);
  }
}
