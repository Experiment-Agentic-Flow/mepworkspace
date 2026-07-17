import { Observable, of, throwError } from 'rxjs';
import { TakeoffCalculatorState } from './takeoff-calculator-state';
import { TakeoffCalculatorStatus } from './takeoff-calculator.component';
import { Formula, FormulaResult, Variable, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import {
  FormulaEngineVariableValue,
  EvaluatedFormulaResult,
  FormulaEngineErrorReturn,
} from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { HttpErrorResponse } from '@angular/common/http';

enum MockEngineModes {
  noResult,
  FirstIsUndef,
  FirstHasError,
  Ok,
  ThrowEx,
}

// Just another way to mock FormulaEngineManager
class MockFormulaEngineManager {
  mode: MockEngineModes;

  evaluateFormulas(): Observable<EvaluatedFormulaResult[]> {
    let results: EvaluatedFormulaResult[];

    switch (this.mode) {
      case MockEngineModes.noResult:
        return of(undefined) as any;
      case MockEngineModes.FirstIsUndef:
        return of([undefined]) as any;
      case MockEngineModes.FirstHasError:
        results = [new EvaluatedFormulaResult(), new EvaluatedFormulaResult()];
        const er = new FormulaEngineErrorReturn();
        er.message = 'error';
        results[0].errors = results[1].errors = [er];
        return of(results) as any;
      case MockEngineModes.Ok:
        results = [new EvaluatedFormulaResult(), new EvaluatedFormulaResult()];
        results[0].resultVariableValue = results[1].resultVariableValue = new FormulaEngineVariableValue(
          'name',
          1,
          'sqft'
        );
        return of(results) as any;
      default:
        return throwError('error') as any;
    }
  }

  evaluateFormula(): Observable<EvaluatedFormulaResult> {
    switch (this.mode) {
      case MockEngineModes.noResult:
        return of(undefined) as any;
      default: //case MockEngineModes.FirstHasError:
        const result = new EvaluatedFormulaResult();
        const er = new FormulaEngineErrorReturn();
        er.message = 'error';
        result.errors = [er];
        return of(result) as any;
    }
  }
}

describe('TakeoffCalculatorState', () => {
  const mockTrans = <any>{ translate: () => 'aaa [[0]] bbb [[1]] ccc' };

  describe('getErrorMessageFromHttpErrorResponse', () => {
    it('should return a status-based error message when HTTP status code is present', () => {
      const error = { status: 401, message: 'service error message' } as HttpErrorResponse;
      const result = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(mockTrans, error);
      expect(result.includes(error.message)).toBe(false);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return the original error message when HTTP status code is absent', () => {
      const error = { status: undefined, message: 'error message' } as HttpErrorResponse;
      const result = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(mockTrans, error);
      expect(result).toBe(error.message);
    });
  });

  describe('calculateQuantityResult', () => {
    it('should calculate quantity results for multiple formulas', () => {
      // COVERAGE_ONLY
      const engine = new MockFormulaEngineManager();
      const state = new TakeoffCalculatorState(mockTrans, <any>engine, () => false);

      [MockEngineModes.noResult, MockEngineModes.FirstIsUndef].forEach((mode) => {
        engine.mode = mode;
        expect(state.calculateQuantityResult([new Formula(), new Formula()], [], [], undefined)).toBeUndefined();
      });

      [MockEngineModes.FirstHasError, MockEngineModes.Ok].forEach((mode) => {
        engine.mode = mode;
        state.calculateQuantityResult(
          [new Formula(), new Formula()],
          [new VariableValue('v1', 1, 'sqft'), new VariableValue('v2', 2, 'm')],
          [new FormulaResult('1', 'v1'), new FormulaResult('2', 'v2')],
          undefined
        );
        if (mode === MockEngineModes.FirstHasError) {
          expect(state.errorMessage).toBeDefined();
        }
      });

      engine.mode = MockEngineModes.ThrowEx;
      expect(state.calculateQuantityResult([new Formula(), new Formula()], [], [], undefined)).toBeUndefined();

      // catch ex
      state.calculateQuantityResult([new Formula(), new Formula()], undefined, undefined, undefined);
    });

    it('should set status to None and not throw when formula array contains an undefined element', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      expect(() => state.calculateQuantityResult([undefined], undefined, undefined, undefined)).not.toThrow();
      expect(state.status).toBe(TakeoffCalculatorStatus.None);
    });

    it('should do nothing when formula array is empty', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.prepareForLoad('desc', 'm');
      state.calculateQuantityResult([], undefined, undefined, undefined);
      expect(state.status).toBe(TakeoffCalculatorStatus.None);
    });

    it('should invoke engine and set status to None when single formula with formulaDefinition is evaluated', () => {
      const engine = new MockFormulaEngineManager();
      const state = new TakeoffCalculatorState(mockTrans, <any>engine, () => false);
      const formula = new Formula();
      formula.variables = [];
      formula.formulaDefinition = 'Length of Wall 1';

      engine.mode = MockEngineModes.noResult;
      state.calculateQuantityResult([formula], [], [], undefined);
      expect(state.status).toBe(TakeoffCalculatorStatus.None);

      engine.mode = MockEngineModes.FirstHasError;
      state.calculateQuantityResult([formula], [], [], undefined);
      expect(state.status).toBe(TakeoffCalculatorStatus.None);
      expect(state.errorMessage.length).toBeGreaterThan(0);
    });
  });

  describe('warningMessage', () => {
    it('should return empty string when no warning conditions are met', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      expect(state.warningMessage).toBe('');
    });

    it('should return auto-load warning containing item description when autoFormulaLoaded and formulaNotFound are true', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.prepareForLoad('desc', 'm');
      state.autoFormulaLoaded = true;
      state.formulaNotFound = true;
      const warning = state.warningMessage;
      expect(warning.length).toBeGreaterThan(0);
      expect(warning).toContain('desc');
    });

    it('should return assembly header warning when formulaNotFound is true, autoFormulaLoaded is false, and isAssemblyHeader is true', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.prepareForLoad('desc', 'm');
      state.autoFormulaLoaded = false;
      state.formulaNotFound = true;
      state.isAssemblyHeader = true;
      expect(state.warningMessage.length).toBeGreaterThan(0);
    });

    it('should return member-deleted warning when autoFormulaLoaded and formulaNotFound are true and isAssemblyHeader is false', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.prepareForLoad('desc', 'm');
      state.autoFormulaLoaded = true;
      state.formulaNotFound = true;
      state.isAssemblyHeader = false;
      expect(state.warningMessage.length).toBeGreaterThan(0);
    });
  });

  describe('errorMessage', () => {
    it('should return empty string when no error conditions are set', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      expect(state.errorMessage).toBe('');
    });

    it('should include primary error and unit mismatch message when unitMismatch is true and errorArgs has items', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.setErrorMessage('Error');
      state.formulaNotFound = true;
      state.errorArgs = ['item'];
      state.unitMismatch = true;
      const msg = state.errorMessage;
      expect(msg.length).toBeGreaterThan(0);
      expect(msg).toContain('Error');
    });

    it('should include unit mismatch message when unitMismatch and isAssemblyHeader are true with null errorArgs', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.setErrorMessage('Error');
      state.formulaNotFound = true;
      state.errorArgs = null;
      state.isAssemblyHeader = true;
      state.unitMismatch = true;
      expect(state.errorMessage.length).toBeGreaterThan(0);
    });
  });

  describe('itemUnitChanged', () => {
    it('should set unitMismatch to true when canConvertUnits returns false', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      state.itemUnitChanged('ft');
      expect(state.unitMismatch).toBe(true);
    });

    it('should set unitMismatch to false when canConvertUnits returns true', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => true);
      state.itemUnitChanged('m');
      expect(state.unitMismatch).toBe(false);
    });
  });

  describe('formulaLoaded', () => {
    it('should set status to None and clear error messages when a formula with empty variables is loaded', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => true);
      state.setErrorMessage('previous error');
      const formula = new Formula();
      formula.variables = [];
      state.formulaLoaded(formula);
      expect(state.status).toBe(TakeoffCalculatorStatus.None);
      expect(state.errorMessage).toBe('');
    });

    it('should sort variables ascending by order when formula is loaded', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      const formula = new Formula();
      formula.formulaMetaData = null;
      formula.variables = [new Variable(), new Variable()];
      formula.variables[0].order = 2;
      formula.variables[1].order = 1;
      state.formulaLoaded(formula);
      expect(state.variablesList.length).toBe(2);
      expect(state.variablesList[0].order).toBe(1);
      expect(state.variablesList[1].order).toBe(2);
    });

    it('should not throw and should leave status as None when formula variables are undefined', () => {
      const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);
      const formula = new Formula();
      expect(() => state.formulaLoaded(formula)).not.toThrow();
      expect(state.status).toBe(TakeoffCalculatorStatus.None);
    });
  });
});
