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

  describe('warningMessage', () => {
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
  });

  describe('errorMessage', () => {
    it('should return error message when set', () => {
      const state = createState();

      state.setMessages('error', '');

      expect(state.errorMessage()).toBe('error');
    });

    it('should return empty error message when set to undefined', () => {
      const state = createState();

      state.setMessages(undefined as any, '');

      expect(state.errorMessage()).toBe('');
    });
  });

  describe('formulaLoaded', () => {
    it('should set formulaResult with correct values when formula is loaded', () => {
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
      expect(state.status()).toBe(FormulasCalculatorStatus.None);
      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });

    it('should reset status to None when new formula is loaded', () => {
      const state = createState();

      state.setStatus(FormulasCalculatorStatus.Calculating);

      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      state.formulaLoaded(formula);

      expect(state.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should clear error and warning messages when formula is loaded', () => {
      const state = createState();
      state.setMessages('error', 'warning');

      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      state.formulaLoaded(formula);

      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });

    it('should set correct defaults when formula has empty values', () => {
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

    it('should sort variables ascending by order when formula is loaded', () => {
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
    it('should update status when setStatus is called', () => {
      const state = createState();

      state.setStatus(FormulasCalculatorStatus.Calculating);

      expect(state.status()).toBe(FormulasCalculatorStatus.Calculating);
    });
  });

  describe('setFormulaResult', () => {
    it('should update formulaResult when setFormulaResult is called', () => {
      const state = createState();

      const newResult = { id: 'new-id', name: 'New Name', value: 42, unit: 'IN' };
      state.setFormulaResult(newResult as any);

      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(42);
      expect(result.unit).toBe('IN');
    });

    it('should replace previous formulaResult when setFormulaResult is called again', () => {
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

    it('should preserve zero value when setFormulaResult is called with zero', () => {
      const state = createState();

      const newResult = { id: 'zero-id', name: 'Zero', value: 0, unit: 'EA' };
      state.setFormulaResult(newResult as any);

      expect(state.formulaResult().value).toBe(0);
    });
  });

  describe('setFormulaResultValue', () => {
    it('should update only the value while preserving other fields when setFormulaResultValue is called', () => {
      const state = createState();

      const resultValue = { id: 'new-id', name: 'New Name', value: 42, unit: 'IN' };
      state.setFormulaResult(resultValue);

      state.setFormulaResultValue(100);

      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(100);
      expect(result.unit).toBe('IN');
    });
  });

  describe('updateValueChange', () => {
    it('should update value, valueName, and preserve other fields when updateValueChange is called', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      formula.variables = [variableA];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('A', 50, 'Updated Value Name');

      const values = state.valuesList();
      expect(values.length).toBe(1);
      expect(values[0].name).toBe('A');
      expect(values[0].value).toBe(50);
      expect(values[0].valueName).toBe('Updated Value Name');
      expect(values[0].unit).toBe('IN');
    });

    it('should preserve unit and all original fields when updateValueChange is called', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      formula.variables = [variableA];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('A', 75, 'New Name');

      const values = state.valuesList();
      expect(values[0].name).toBe('A');
      expect(values[0].unit).toBe('IN');
      expect(values[0].value).toBe(75);
      expect(values[0].valueName).toBe('New Name');
    });

    it('should not modify other values when only one variable is updated', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      const variableB = { name: 'B', order: 2, unit: 'FT' } as any;
      const variableC = { name: 'C', order: 3, unit: 'M' } as any;
      formula.variables = [variableA, variableB, variableC];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      const valuesBefore = state.valuesList();
      const valueBBefore = valuesBefore[1];
      const valueCBefore = valuesBefore[2];

      state.updateValueChange('A', 100, 'Changed A');

      const valuesAfter = state.valuesList();
      expect(valuesAfter.length).toBe(3);
      expect(valuesAfter[1].name).toBe(valueBBefore.name);
      expect(valuesAfter[1].value).toBe(valueBBefore.value);
      expect(valuesAfter[1].valueName).toBe(valueBBefore.valueName);
      expect(valuesAfter[2].name).toBe(valueCBefore.name);
      expect(valuesAfter[2].value).toBe(valueCBefore.value);
      expect(valuesAfter[2].valueName).toBe(valueCBefore.valueName);
    });

    it('should update value when target is the middle variable', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      const variableB = { name: 'B', order: 2, unit: 'FT' } as any;
      const variableC = { name: 'C', order: 3, unit: 'M' } as any;
      formula.variables = [variableA, variableB, variableC];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('B', 200, 'Middle Value');

      const values = state.valuesList();
      expect(values[1].name).toBe('B');
      expect(values[1].value).toBe(200);
      expect(values[1].valueName).toBe('Middle Value');
    });

    it('should update value when target is the last variable', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      const variableB = { name: 'B', order: 2, unit: 'FT' } as any;
      const variableC = { name: 'C', order: 3, unit: 'M' } as any;
      formula.variables = [variableA, variableB, variableC];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('C', 300, 'Last Value');

      const values = state.valuesList();
      expect(values[2].name).toBe('C');
      expect(values[2].value).toBe(300);
      expect(values[2].valueName).toBe('Last Value');
    });

    it('should update with zero value when updateValueChange is called with zero', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      formula.variables = [variableA];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('A', 0, 'Zero Value');

      const values = state.valuesList();
      expect(values[0].value).toBe(0);
      expect(values[0].valueName).toBe('Zero Value');
    });

    it('should update with negative value when updateValueChange is called with a negative number', () => {
      const state = createState();

      const formula = new Formula();
      formula.id = 'test-formula';
      formula.name = 'Test Formula';
      formula.unit = 'FT';
      const variableA = { name: 'A', order: 1, unit: 'IN' } as any;
      formula.variables = [variableA];
      formula.formulaMetaData = undefined as any;

      state.formulaLoaded(formula);

      state.updateValueChange('A', -50, 'Negative Value');

      const values = state.valuesList();
      expect(values[0].value).toBe(-50);
      expect(values[0].valueName).toBe('Negative Value');
    });
  });
});
