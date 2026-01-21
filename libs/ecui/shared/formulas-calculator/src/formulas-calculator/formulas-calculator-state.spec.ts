import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoService } from '@jsverse/transloco';
import { of, Subject, throwError } from 'rxjs';

import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { VariableValue } from '@hcworkspace/ecui/shared/formulas/model';

import { FormulasCalculatorState, FormulasCalculatorStatus } from './formulas-calculator-state';

describe('FormulasCalculatorState', () => {
  const events$ = new Subject<any>();
  const translocoStub: Partial<TranslocoService> = {
    translate: (key: string) => key,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  it('prepareForLoad resets state', () => {
    const mgr: any = { emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }) };
    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    state.prepareForLoad('X', 'EA');
    expect(state.status).toBe(FormulasCalculatorStatus.None);
    expect(state.errorMessage).toBe('');
  });

  it('clear and setErrorMessage behave as expected', () => {
    const mgr: any = { emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }) };
    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    state.setErrorMessage('boom');
    expect(state.errorMessage).toBe('boom');
    state.clearErrorMessage();
    expect(state.errorMessage).toBe('');

    state.status = FormulasCalculatorStatus.Calculating;
    state.clear();
    expect(state.status).toBe(FormulasCalculatorStatus.None);
  });

  it('warningMessage includes formulaNotFound info when set', () => {
    const mgr: any = { emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }) };
    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    state.formulaNotFound = true;
    state.errorArgs = ['X', 'Y'];
    expect(state.warningMessage).toContain('takeoffCalculator.memberItemDeleted');
  });

  it('calculateQuantityResultSingle handles empty definition', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 10, unit: 'EA' } }),
      evaluateFormula: jest.fn(),
    };
    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = '';

    const values: VariableValue[] = [];

    let completed = false;
    state.formulaCalculationComplete$.subscribe(() => (completed = true));

    state.calculateQuantityResultSingle(formula, values, () => undefined as any);

    expect(state.formulaResult.value).toBe(10);
    expect(completed).toBe(true);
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

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.formulaResult.value).toBe(7);
    expect(state.errorMessage).toContain('E1');
    expect(state.errorMessage).toContain('UE1');
    expect(state.warningMessage).toContain('UW1');
  });

  it('calculateQuantityResultSingle uses formula.unit when result unit missing', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => of({ resultVariableValue: { value: 7 }, errors: [], userErrorMessages: [], userWarningMessages: [] }),
    };

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.formulaResult.unit).toBe('EA');
  });

  it('calculateQuantityResultSingle maps non-http error via JSON stringify', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => throwError(() => ({ name: 'OtherError', message: 'nope' })),
    };

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.errorMessage).toContain('OtherError');
  });

  it('calculateQuantityResultSingle catches synchronous exceptions', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => {
        throw new Error('sync');
      },
    };

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);
    expect(state.status).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle handles undefined formula input', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: jest.fn(),
    };

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);
    state.calculateQuantityResultSingle(undefined as any, [], () => undefined as any);
    expect(state.status).toBe(FormulasCalculatorStatus.None);
  });

  it('calculateQuantityResultSingle maps HttpErrorResponse', () => {
    const mgr: any = {
      emptyFormulaEvaluateResult: jest.fn(),
      evaluateFormula: () => throwError(() => new HttpErrorResponse({ status: 500, statusText: 'fail' })),
    };

    const state = new FormulasCalculatorState(translocoStub as TranslocoService, mgr as FormulaEngineManager, () => true);

    const formula = new Formula();
    formula.id = 'f1';
    formula.name = 'Test';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A';

    state.calculateQuantityResultSingle(formula, [], () => undefined as any);

    expect(state.errorMessage).toContain('errorMessageForServiceFailures.errorFormulaService');
  });
});
