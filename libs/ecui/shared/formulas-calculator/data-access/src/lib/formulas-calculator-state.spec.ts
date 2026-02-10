import { TestBed } from '@angular/core/testing';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';

import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { FormulasCalculatorState } from './formulas-calculator-state';

describe('FormulasCalculatorState', () => {
  const createState = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [FormulasCalculatorState],
    });

    return TestBed.inject(FormulasCalculatorState);
  };
  
  it('clearErrorMessage clears error state', () => {
    const state = createState();

    state.setMessages('error', 'warning');
    expect(state.errorMessage()).toBe('error');

    state.clearErrorMessage();
    expect(state.errorMessage()).toBe('');
    expect(state.warningMessage()).toBe('warning');
  });

  describe('computed messages', () => {
    it('should return empty warning message when not set', () => {
      const state = createState();

      state.setMessages('error', '');

      expect(state.warningMessage()).toBe('');
    });

    it('should return trimmed warning message when set', () => {
      const state = createState();

      state.setMessages('', ' warning ');

      expect(state.warningMessage()).toBe('warning');
    });

    it('should return empty error message when set to undefined', () => {
      const state = createState();

      state.setMessages(undefined as any, '');

      expect(state.errorMessage()).toBe('');
    });
  });

  describe('formulaLoaded', () => {
    it('should set formulaResult with correct values from formula', () => {
      const state = createState();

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
      const state = createState();

      state.setStatus(FormulasCalculatorStatus.Calculating);

      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      state.formulaLoaded(formula);

      expect(state.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should clear error and warning messages', () => {
      const state = createState();
      state.setMessages('error', 'warning');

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
      const state = createState();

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

    it('should sort variables by order', () => {
      const state = createState();

      const formula = new Formula();
      const variableA = { name: 'A', order: 2 } as any;
      const variableB = { name: 'B', order: 1 } as any;
      formula.variables = [variableA, variableB];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      const variables = state.variablesList();
      expect(variables.length).toBe(2);
      expect(variables[0].name).toBe('B');
      expect(variables[1].name).toBe('A');
    });

    it('should filter variables when metadata lists variablesUsed', () => {
      const state = createState();

      const formula = new Formula();
      const variableA = { name: 'A', order: 1 } as any;
      const variableB = { name: 'B', order: 2 } as any;
      formula.variables = [variableA, variableB];
      formula.formulaMetaData.variablesUsed = ['B'];

      state.formulaLoaded(formula);

      const variables = state.variablesList();
      expect(variables.length).toBe(1);
      expect(variables[0].name).toBe('B');
    });
  });

  describe('setStatus', () => {
    it('should update status state', () => {
      const state = createState();

      state.setStatus(FormulasCalculatorStatus.Calculating);

      expect(state.status()).toBe(FormulasCalculatorStatus.Calculating);
    });
  });

  describe('setFormulaResult', () => {
    it('should update formulaResult state', () => {
      const state = createState();

      const newResult = { id: 'new-id', name: 'New Name', value: 42, unit: 'IN' };
      state.setFormulaResult(newResult as any);

      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(42);
      expect(result.unit).toBe('IN');
    });

    it('should replace previous formulaResult', () => {
      const state = createState();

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
      const state = createState();

      const newResult = { id: 'zero-id', name: 'Zero', value: 0, unit: 'EA' };
      state.setFormulaResult(newResult as any);

      expect(state.formulaResult().value).toBe(0);
    });

    it('should handle result with negative value', () => {
      const state = createState();

      const newResult = { id: 'neg-id', name: 'Negative', value: -15, unit: 'FT' };
      state.setFormulaResult(newResult as any);

      expect(state.formulaResult().value).toBe(-15);
    });
  });
});
