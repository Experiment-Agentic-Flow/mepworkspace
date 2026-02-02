import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of, Subject, throwError } from 'rxjs';

import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { VariableValue } from '@hcworkspace/ecui/shared/formulas/model';

import { FormulasCalculatorState, FormulasCalculatorStatus } from './formulas-calculator-state';

describe('FormulasCalculatorState', () => {
  const events$ = new Subject<any>();
  const translocoStub: Partial<TranslocoService> = {
    translate: (<T = string>(key: any) => key as T) as any,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  const createState = (mgr: any) => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        FormulasCalculatorState,
        { provide: TranslocoService, useValue: translocoStub },
        { provide: FormulaEngineManager, useValue: mgr },
      ],
    });

    return TestBed.inject(FormulasCalculatorState);
  };

  it('prepareForLoad resets state', () => {
    const mgr: any = { emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }) };
    const state = createState(mgr);

    state.prepareForLoad();
    expect(state.status()).toBe(FormulasCalculatorStatus.None);
    expect(state.errorMessage()).toBe('');
  });

  it('clearErrorMessage clears error state', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }),
      evaluateFormula: () => throwError(() => new HttpErrorResponse({ status: 500, statusText: 'fail' })),
    };
    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.errorMessage()).toContain('errorMessageForServiceFailures.errorFormulaService');

    state.clearErrorMessage();
    expect(state.errorMessage()).toBe('');

    state.setStatus(FormulasCalculatorStatus.Calculating);
    state.clear();
    expect(state.status()).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle handles empty definition', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 10, unit: 'EA' } }),
      evaluateFormula: jest.fn(),
    };
    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = '';

    const values: VariableValue[] = [];

    state.calculateQuantityResultSingle(formula, values, () => undefined as any);

    expect(state.formulaResult().value).toBe(10);
    expect(state.status()).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle handles empty definition with null value in result', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: null, unit: 'EA' } }),
      evaluateFormula: jest.fn(),
    };
    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = '';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.formulaResult().value).toBe(0);
    expect(state.formulaResult().unit).toBe('EA');
  });

  it('calculateQuantityResultSingle handles empty definition with null unit in result', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 5, unit: null } }),
      evaluateFormula: jest.fn(),
    };
    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = '';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.formulaResult().value).toBe(5);
    expect(state.formulaResult().unit).toBe('');
  });

  it('calculateQuantityResultSingle aggregates errors and warnings', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () =>
        of({
          resultVariableValue: { value: 7, unit: 'EA' },
          errors: [{ message: 'E1' }],
          userErrorMessages: ['UE1'],
          userWarningMessages: ['UW1'],
        }),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.formulaResult().value).toBe(7);
    expect(state.errorMessage()).toContain('E1');
    expect(state.errorMessage()).toContain('UE1');
    expect(state.warningMessage()).toContain('UW1');
  });

  it('calculateQuantityResultSingle uses formula.unit when result unit missing', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => of({ resultVariableValue: { value: 7 }, errors: [], userErrorMessages: [], userWarningMessages: [] }),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.formulaResult().unit).toBe('EA');
  });

  it('calculateQuantityResultSingle handles null value in result', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => of({ resultVariableValue: { value: null, unit: 'IN' }, errors: [], userErrorMessages: [], userWarningMessages: [] }),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.formulaResult().value).toBe(0);
    expect(state.formulaResult().unit).toBe('IN');
  });

  it('calculateQuantityResultSingle handles null unit in result with formula fallback', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => of({ resultVariableValue: { value: 15, unit: null }, errors: [], userErrorMessages: [], userWarningMessages: [] }),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'FT';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.formulaResult().value).toBe(15);
    expect(state.formulaResult().unit).toBe('FT');
  });

  it('calculateQuantityResultSingle maps non-http error via JSON stringify', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => throwError(() => ({ name: 'OtherError', message: 'nope' })),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.errorMessage()).toContain('OtherError');
  });

  it('calculateQuantityResultSingle catches synchronous exceptions', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => {
        throw new Error('sync');
      },
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.status()).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle handles undefined formula input', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: jest.fn(),
    };

    const state = createState(mgr);
    state.calculateQuantityResultSingle(undefined as any, [], () => undefined as any);
    expect(state.status()).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle maps HttpErrorResponse', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => throwError(() => new HttpErrorResponse({ status: 500, statusText: 'fail' })),
    };

    const state = createState(mgr);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.errorMessage()).toContain('errorMessageForServiceFailures.errorFormulaService');
  });

  describe('formulaLoaded', () => {
    it('should set formulaResult with correct values from formula', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test Formula';
      formula.unit = 'FT';

      state.formulaLoaded(formula);

      const result = state.formulaResult();
      expect(result.id).toBe('test-id');
      expect(result.name).toBe('Test Formula');
      expect(result.value).toBe(0);
      expect(result.unit).toBe('FT');
    });

    it('should reset status to None', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      state.setStatus(FormulasCalculatorStatus.Calculating);

      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      state.formulaLoaded(formula);

      expect(state.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should clear error and warning messages', () => {
      const mgr: any = {
        emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }),
        evaluateFormula: () => throwError(() => new HttpErrorResponse({ status: 500, statusText: 'fail' })),
      };
      const state = createState(mgr);

      // Set an error first
      const errorFormula = new Formula();
      errorFormula.id = 'err';
      errorFormula.name = 'Error';
      errorFormula.unit = 'EA';
      errorFormula.formulaDefinition = 'A';
      state.calculateQuantityResultSingle(errorFormula, [], () => undefined as any);

      expect(state.errorMessage()).not.toBe('');

      // Load a new formula
      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      state.formulaLoaded(formula);

      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });

    it('should handle formula with empty values', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const formula = new Formula();
      formula.id = '';
      formula.name = '';
      formula.unit = '';

      state.formulaLoaded(formula);

      const result = state.formulaResult();
      expect(result.id).toBe('');
      expect(result.name).toBe('');
      expect(result.value).toBe(0);
      expect(result.unit).toBe('');
      expect(state.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle exceptions gracefully and log them', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      // Create a formula object that will cause FormulaResult constructor to throw
      // by using a Proxy that throws on property access
      const problematicFormula = new Proxy(new Formula(), {
        get: (target, prop) => {
          if (prop === 'id' || prop === 'name' || prop === 'unit') {
            throw new Error('Test error in formula property access');
          }
          return target[prop as keyof Formula];
        }
      });

      // This should not throw, but should log the exception
      expect(() => state.formulaLoaded(problematicFormula)).not.toThrow();
    });
  });

  describe('setFormulaResult', () => {
    it('should update formulaResult state', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const newResult = { id: 'new-id', name: 'New Name', value: 42, unit: 'IN' };
      state.setFormulaResult(newResult as any);

      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(42);
      expect(result.unit).toBe('IN');
    });

    it('should replace previous formulaResult', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const formula = new Formula();
      formula.id = 'original-id';
      formula.name = 'Original';
      formula.unit = 'FT';
      state.formulaLoaded(formula);

      expect(state.formulaResult().id).toBe('original-id');

      const newResult = { id: 'updated-id', name: 'Updated', value: 100, unit: 'M' };
      state.setFormulaResult(newResult as any);

      const result = state.formulaResult();
      expect(result.id).toBe('updated-id');
      expect(result.name).toBe('Updated');
      expect(result.value).toBe(100);
      expect(result.unit).toBe('M');
    });

    it('should handle result with zero value', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const newResult = { id: 'zero-id', name: 'Zero', value: 0, unit: 'EA' };
      state.setFormulaResult(newResult as any);

      expect(state.formulaResult().value).toBe(0);
    });

    it('should handle result with negative value', () => {
      const mgr: any = { emptyFormulaEvaluateResult: jest.fn() };
      const state = createState(mgr);

      const newResult = { id: 'neg-id', name: 'Negative', value: -15, unit: 'FT' };
      state.setFormulaResult(newResult as any);

      expect(state.formulaResult().value).toBe(-15);
    });
  });
});
