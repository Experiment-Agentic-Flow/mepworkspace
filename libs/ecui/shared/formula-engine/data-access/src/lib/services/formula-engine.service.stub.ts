import { of } from "rxjs"
import { FormulaEngineService } from "./formula-engine.service"

export class FormulaEngineServiceStub {
  static provide() { return { provide: FormulaEngineService, useFactory: () => new FormulaEngineServiceStub() } }
  evaluateFormula() { return of(undefined) }
  evaluateFormulas() { return of([]) }
  validateFormula() { return of(undefined) }
  validateFormulas() { return of(undefined) }
  getHealth() { return of({version: "0.0", buildVersion: "0.0"}) }
  getUnitOfMeasures() { return of([]) }
}