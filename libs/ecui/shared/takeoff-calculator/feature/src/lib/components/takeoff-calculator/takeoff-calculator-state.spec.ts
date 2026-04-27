import { Observable, of, throwError } from 'rxjs';
import { TakeoffCalculatorState } from "./takeoff-calculator-state";
import { TakeoffCalculatorStatus } from "./takeoff-calculator.component";
import { Formula, FormulaResult, Variable, VariableValue } from "@hcworkspace/ecui/shared/formulas/model";
import {
    FormulaEngineVariableValue,
    EvaluatedFormulaResult,
    FormulaEngineErrorReturn
} from '@hcworkspace/ecui/shared/formula-engine/data-access';
import { HttpErrorResponse } from "@angular/common/http";

enum MockEngineModes { noResult, FirstIsUndef, FirstHasError, Ok, ThrowEx }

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
                results[0].resultVariableValue = results[1].resultVariableValue = new FormulaEngineVariableValue('name', 1, 'sqft')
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
                result.errors  = [er];
                return of(result) as any;
        }
    }
}

describe('TakeoffCalculatorState', () => {
  const mockTrans = <any>{ translate: () => 'aaa [[0]] bbb [[1]] ccc' };

  describe('getErrorMessageFromHttpErrorResponse', () => {
    it('should resolve the error message from an HTTP error response', () => {
      let error = { status: 401, message: "service error message"} as HttpErrorResponse;
      let result = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(mockTrans, error);
      expect(result.includes(error.message)).toBeFalse();

      error = { status: undefined, message: "error message"} as HttpErrorResponse;
      result = TakeoffCalculatorState.getErrorMessageFromHttpErrorResponse(mockTrans, error);
      expect(result.includes(error.message)).toBeTrue();
    });
  });

  describe('calculateQuantityResult', () => {
    it('should calculate quantity results for multiple formulas', () => { // COVERAGE_ONLY
        const engine = new MockFormulaEngineManager();
        const state = new TakeoffCalculatorState(mockTrans, <any>engine, () => false);

        [MockEngineModes.noResult, MockEngineModes.FirstIsUndef].forEach(mode => {
            engine.mode = mode;
            expect(state.calculateQuantityResult([new Formula(), new Formula()], [], [], undefined)).toBeUndefined();
        });

        [MockEngineModes.FirstHasError, MockEngineModes.Ok].forEach(mode => {
            engine.mode = mode;
            state.calculateQuantityResult(
                [new Formula(), new Formula()], [new VariableValue('v1', 1, 'sqft'), new VariableValue('v2', 2, 'm')], 
                [new FormulaResult('1', 'v1'), new FormulaResult('2', 'v2')], undefined
            );
            if (mode === MockEngineModes.FirstHasError) expect(state.errorMessage).toBeDefined();
        });

        engine.mode = MockEngineModes.ThrowEx;
        expect(state.calculateQuantityResult([new Formula(), new Formula()], [], [], undefined)).toBeUndefined();

        // catch ex
        state.calculateQuantityResult([new Formula(), new Formula()], undefined, undefined, undefined);
    });
  });

  describe('general', () => {
    it('should exercise general state branches', () => {
        const state = new TakeoffCalculatorState(mockTrans, undefined, () => false);

        // Get warnings and errors
        expect(state.warningMessage).toBe('');
        expect(state.errorMessage).toBe('');

        state.prepareForLoad('desc', 'm');
        state.formulaNotFound = true;
        state.autoFormulaLoaded = true;
        expect(state.warningMessage.length).toBeGreaterThan(0);

        state.prepareForLoad('desc', 'm');
        state.autoFormulaLoaded = false;
        state.formulaNotFound = true;
        state.isAssemblyHeader = true;
        expect(state.warningMessage.length).toBeGreaterThan(0);

        state.prepareForLoad('desc', 'm');
        state.autoFormulaLoaded = true;
        state.formulaNotFound = true;
        state.isAssemblyHeader = false;
        expect(state.warningMessage.length).toBeGreaterThan(0);

        state.setErrorMessage('Error');
        state.formulaNotFound = true;
        state.errorArgs =[];
        state.errorArgs.push('item');
        state.unitMismatch = true;
        expect(state.errorMessage.length).toBeGreaterThan(0);

        state.setErrorMessage('Error');
        state.formulaNotFound = true;
        state.errorArgs = null;
        state.isAssemblyHeader = true;
        state.unitMismatch = true;
        expect(state.errorMessage.length).toBeGreaterThan(0);

        // Catch errors
        state.calculateQuantityResult([undefined], undefined, undefined, undefined);
        expect(state.status).toBe(TakeoffCalculatorStatus.None);
        //state.formulaLoaded(undefined);

        // else paths
        state.itemUnitChanged('ft');
        state.calculateQuantityResult([], undefined, undefined, undefined);

        const formula = new Formula()
        state.formulaLoaded(formula);

        formula.variables = [new Variable(), new Variable()];
        formula.variables[0].order = 2;
        formula.variables[1].order = 1;
        state.formulaLoaded(formula);

        formula.formulaDefinition = 'Length of Wall 1';
        const engine = new MockFormulaEngineManager();
        state.formulaEngineManager = <any>engine;

        [MockEngineModes.noResult, MockEngineModes.FirstHasError].forEach(mode => {
            engine.mode = mode;
            state.calculateQuantityResult([formula], [], [], undefined);
        });
    })
  });
});
