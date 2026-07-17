import { TestBed } from '@angular/core/testing';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesFormulaCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/model';
import { AssembliesFormulaCalculatorState } from './assemblies-formula-calculator-state';

describe('AssembliesFormulaCalculatorState', () => {
  let state: InstanceType<typeof AssembliesFormulaCalculatorState>;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AssembliesFormulaCalculatorState],
    });
    state = TestBed.inject(AssembliesFormulaCalculatorState);
  });

  const createFormulaWithVariables = (
    ...variables: Array<{ name: string; order: number; unit?: string; drawingId?: string; annotationId?: string }>
  ) => {
    const formula = new Formula();
    formula.id = 'test-formula';
    formula.name = 'Test Formula';
    formula.unit = 'FT';
    formula.variables = variables as any;
    formula.formulaMetaData = undefined as any;
    return formula;
  };

  describe('initial state', () => {
    it('should have default status as None when instantiated', () => {
      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should have empty variablesList when instantiated', () => {
      expect(state.variablesList()).toEqual([]);
    });

    it('should have empty valuesList when instantiated', () => {
      expect(state.valuesList()).toEqual([]);
    });

    it('should have empty error and warning messages when instantiated', () => {
      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });
  });

  describe('formulaLoaded', () => {
    it('should set formulaResult with correct values when formula is loaded', () => {
      // Arrange
      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test Formula';
      formula.unit = 'FT';

      // Act
      state.formulaLoaded(formula);

      // Assert
      const result = state.formulaResult();
      expect(result.id).toBe('test-id');
      expect(result.name).toBe('Test Formula');
      expect(result.value).toBe(0);
      expect(result.unit).toBe('FT');
    });

    it('should clear error and warning messages when formula is loaded', () => {
      // Arrange
      state.setMessages('error', 'warning');
      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      // Act
      state.formulaLoaded(formula);

      // Assert
      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });

    it('should reset status to None when formula is loaded after a non-None status', () => {
      // Arrange
      state.setStatus(AssembliesFormulaCalculatorStatus.Calculating);
      const formula = new Formula();
      formula.id = 'test-id';
      formula.name = 'Test';
      formula.unit = 'EA';

      // Act
      state.formulaLoaded(formula);

      // Assert
      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should set formulaResult with empty strings and reset status when formula has empty field values', () => {
      // Arrange
      const formula = new Formula();
      formula.id = '';
      formula.name = '';
      formula.unit = '';

      // Act
      state.formulaLoaded(formula);

      // Assert
      const result = state.formulaResult();
      expect(result.id).toBe('');
      expect(result.name).toBe('');
      expect(result.value).toBe(0);
      expect(result.unit).toBe('');
      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should sort variablesList ascending by order when formula is loaded', () => {
      // Arrange
      const formula = new Formula();
      formula.variables = [
        { name: 'A', order: 2 },
        { name: 'B', order: 1 },
      ] as any;
      formula.formulaMetaData = undefined as any;

      // Act
      state.formulaLoaded(formula);

      // Assert
      const variables = state.variablesList();
      expect(variables.length).toBe(2);
      expect(variables[0].name).toBe('B');
      expect(variables[1].name).toBe('A');
      const values = state.valuesList();
      expect(values.length).toBe(2);
      expect(values[0].name).toBe('B');
      expect(values[1].name).toBe('A');
    });

    it('should filter variablesList to only variablesUsed when formulaMetaData specifies them', () => {
      // Arrange
      const formula = new Formula();
      formula.variables = [
        { name: 'A', order: 1 },
        { name: 'B', order: 2 },
      ] as any;
      formula.formulaMetaData.variablesUsed = ['B'];

      // Act
      state.formulaLoaded(formula);

      // Assert
      const variables = state.variablesList();
      expect(variables.length).toBe(1);
      expect(variables[0].name).toBe('B');
      const values = state.valuesList();
      expect(values.length).toBe(1);
      expect(values[0].name).toBe('B');
    });
  });

  describe('updateValueChange', () => {
    it('should update value, valueName, and preserve other fields when variable name matches', () => {
      // Arrange
      const formula = createFormulaWithVariables({
        name: 'A',
        order: 1,
        unit: 'IN',
        drawingId: 'drawing1',
        annotationId: 'annotation1',
      });
      state.formulaLoaded(formula);

      // Act
      state.updateValueChange('A', 50, 'Updated Value Name');

      // Assert
      const values = state.valuesList();
      expect(values.length).toBe(1);
      expect(values[0].name).toBe('A');
      expect(values[0].value).toBe(50);
      expect(values[0].valueName).toBe('Updated Value Name');
      expect(values[0].unit).toBe('IN');
      expect(values[0].drawingId).toBeUndefined();
      expect(values[0].annotationId).toBeUndefined();
    });

    it('should not modify other values in the list when a single variable is updated', () => {
      // Arrange
      const formula = createFormulaWithVariables(
        { name: 'A', order: 1, unit: 'IN' },
        { name: 'B', order: 2, unit: 'FT' },
        { name: 'C', order: 3, unit: 'M' }
      );
      state.formulaLoaded(formula);
      const [, valueBBefore, valueCBefore] = state.valuesList();

      // Act
      state.updateValueChange('A', 100, 'Changed A');

      // Assert
      const valuesAfter = state.valuesList();
      expect(valuesAfter.length).toBe(3);
      expect(valuesAfter[1].name).toBe(valueBBefore.name);
      expect(valuesAfter[1].value).toBe(valueBBefore.value);
      expect(valuesAfter[1].valueName).toBe(valueBBefore.valueName);
      expect(valuesAfter[2].name).toBe(valueCBefore.name);
      expect(valuesAfter[2].value).toBe(valueCBefore.value);
      expect(valuesAfter[2].valueName).toBe(valueCBefore.valueName);
    });

    it('should update the middle variable when the middle name is targeted', () => {
      // Arrange
      const formula = createFormulaWithVariables(
        { name: 'A', order: 1, unit: 'IN' },
        { name: 'B', order: 2, unit: 'FT' },
        { name: 'C', order: 3, unit: 'M' }
      );
      state.formulaLoaded(formula);

      // Act
      state.updateValueChange('B', 200, 'Middle Value');

      // Assert
      const values = state.valuesList();
      expect(values[1].name).toBe('B');
      expect(values[1].value).toBe(200);
      expect(values[1].valueName).toBe('Middle Value');
    });

    it('should update the last variable when the last name is targeted', () => {
      // Arrange
      const formula = createFormulaWithVariables(
        { name: 'A', order: 1, unit: 'IN' },
        { name: 'B', order: 2, unit: 'FT' },
        { name: 'C', order: 3, unit: 'M' }
      );
      state.formulaLoaded(formula);

      // Act
      state.updateValueChange('C', 300, 'Last Value');

      // Assert
      const values = state.valuesList();
      expect(values[2].name).toBe('C');
      expect(values[2].value).toBe(300);
      expect(values[2].valueName).toBe('Last Value');
    });

    it('should set value to zero when zero is passed to updateValueChange', () => {
      // Arrange
      const formula = createFormulaWithVariables({ name: 'A', order: 1, unit: 'IN' });
      state.formulaLoaded(formula);

      // Act
      state.updateValueChange('A', 0, 'Zero Value');

      // Assert
      const values = state.valuesList();
      expect(values[0].value).toBe(0);
      expect(values[0].valueName).toBe('Zero Value');
    });

    it('should set value to a negative number when a negative value is passed to updateValueChange', () => {
      // Arrange
      const formula = createFormulaWithVariables({ name: 'A', order: 1, unit: 'IN' });
      state.formulaLoaded(formula);

      // Act
      state.updateValueChange('A', -50, 'Negative Value');

      // Assert
      const values = state.valuesList();
      expect(values[0].value).toBe(-50);
      expect(values[0].valueName).toBe('Negative Value');
    });
  });

  describe('setStatus', () => {
    it('should update status to Calculating when setStatus is called with Calculating', () => {
      state.setStatus(AssembliesFormulaCalculatorStatus.Calculating);

      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.Calculating);
    });

    it('should update status to Loading when setStatus is called with Loading', () => {
      state.setStatus(AssembliesFormulaCalculatorStatus.Loading);

      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.Loading);
    });

    it('should reset status back to None when setStatus is called with None after Calculating', () => {
      state.setStatus(AssembliesFormulaCalculatorStatus.Calculating);
      state.setStatus(AssembliesFormulaCalculatorStatus.None);

      expect(state.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });
  });

  describe('setMessages', () => {
    it('should return empty warningMessage when empty string is set as warning', () => {
      state.setMessages('error', '');

      expect(state.warningMessage()).toBe('');
      expect(state.errorMessage()).toBe('error');
    });

    it('should return the set string as errorMessage when error message is provided', () => {
      state.setMessages('error', '');

      expect(state.errorMessage()).toBe('error');
      expect(state.warningMessage()).toBe('');
    });

    it('should return trimmed warningMessage when warning with surrounding whitespace is set', () => {
      state.setMessages('', ' warning ');

      expect(state.warningMessage()).toBe('warning');
      expect(state.errorMessage()).toBe('');
    });

    it('should return empty errorMessage when error is set to undefined', () => {
      state.setMessages(undefined as any, '');

      expect(state.errorMessage()).toBe('');
      expect(state.warningMessage()).toBe('');
    });
  });

  describe('setFormulaResult', () => {
    it('should update all formulaResult fields when setFormulaResult is called', () => {
      // Arrange
      const newResult = { id: 'new-id', name: 'New Name', value: 42, unit: 'IN' };

      // Act
      state.setFormulaResult(newResult as any);

      // Assert
      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(42);
      expect(result.unit).toBe('IN');
    });

    it('should replace the previous formulaResult when setFormulaResult is called after formulaLoaded', () => {
      // Arrange
      const formula = new Formula();
      formula.id = 'original-id';
      formula.name = 'Original';
      formula.unit = 'FT';
      state.formulaLoaded(formula);
      expect(state.formulaResult().id).toBe('original-id');

      // Act
      state.setFormulaResult({ id: 'updated-id', name: 'Updated', value: 100, unit: 'M' } as any);

      // Assert
      const result = state.formulaResult();
      expect(result.id).toBe('updated-id');
      expect(result.name).toBe('Updated');
      expect(result.value).toBe(100);
      expect(result.unit).toBe('M');
    });

    it('should store a zero value when setFormulaResult is called with value of zero', () => {
      state.setFormulaResult({ id: 'zero-id', name: 'Zero', value: 0, unit: 'EA' } as any);

      expect(state.formulaResult().value).toBe(0);
    });
  });

  describe('setFormulaResultValue', () => {
    it('should update only the value while preserving id, name, and unit when setFormulaResultValue is called', () => {
      // Arrange
      state.setFormulaResult({ id: 'new-id', name: 'New Name', value: 42, unit: 'IN' });

      // Act
      state.setFormulaResultValue(100);

      // Assert
      const result = state.formulaResult();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Name');
      expect(result.value).toBe(100);
      expect(result.unit).toBe('IN');
    });

    it('should set formulaResult value to zero when zero is passed to setFormulaResultValue', () => {
      // Arrange
      state.setFormulaResult({ id: 'id', name: 'Name', value: 99, unit: 'EA' });

      // Act
      state.setFormulaResultValue(0);

      // Assert
      expect(state.formulaResult().value).toBe(0);
    });
  });
});
