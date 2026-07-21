import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesFormulaCalculatorVariable } from './assemblies-formula-calculator-variable';

describe('AssembliesFormulaCalculatorVariable', () => {
  describe('constructor', () => {
    it('constructor initializes choicesSearchProvider when variable has choices', () => {
      // COVERAGE_ONLY
      const v = new Variable('v1', 'A', 'EA');
      const choice1 = new VariableChoice();
      choice1.code = 1;
      choice1.name = 'Choice 1';
      choice1.order = 0;
      const choice2 = new VariableChoice();
      choice2.code = 2;
      choice2.name = 'Choice 2';
      choice2.order = 1;
      v.choices = [choice1, choice2];
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.choicesSearchProvider).toBeDefined();
    });
  });

  describe('id', () => {
    it('should return empty string when variable id is empty', () => {
      const v = new Variable('', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.id()).toBe('');
    });

    it('should return the variable id when id is defined', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.id()).toBe('v1');
    });
  });

  describe('toolTip', () => {
    it('should return empty string when variable note is undefined', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.toolTip()).toBe('');
    });

    it('should return the variable note when note is defined', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.note = 'hello';
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.toolTip()).toBe('hello');
    });
  });

  describe('hasChoices', () => {
    it('should return true when variable has choices', () => {
      const v = new Variable('v1', 'A', 'EA');
      const choice1 = new VariableChoice();
      choice1.code = 1;
      choice1.name = 'Choice 1';
      choice1.order = 0;
      const choice2 = new VariableChoice();
      choice2.code = 2;
      choice2.name = 'Choice 2';
      choice2.order = 1;
      v.choices = [choice1, choice2];
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.hasChoices()).toBe(true);
      expect(calcVar.choicesSearchProvider.hasItems).toBe(true);
    });

    it('should return false when variable has no choices', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.hasChoices()).toBe(false);
      expect(calcVar.choicesSearchProvider.hasItems).toBe(false);
    });
  });

  describe('validateValue', () => {
    it('should set below-minimum warning with error args when value is below minimum', () => {
      // Arrange
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);

      // Act
      calcVar.validateValue();

      // Assert
      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode);
      expect(calcVar.textInputLogic.errorArgs).toEqual({ minimum: 5 });
    });

    it('should set above-maximum warning with error args when value exceeds maximum', () => {
      // Arrange
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);

      // Act
      calcVar.validateValue();

      // Assert
      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode);
      expect(calcVar.textInputLogic.errorArgs).toEqual({ maximum: 10 });
    });

    it('should clear error code and warning when value is within range', () => {
      // Arrange
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(7);

      // Act
      calcVar.validateValue();

      // Assert
      expect(calcVar.textInputLogic.errorCode).toBe('');
      expect(calcVar.textInputLogic.isWarning).toBe(false);
    });

    it('should not warn when value is below range but no minimum is set', () => {
      // Arrange
      const v = new Variable('v1', 'A', 'EA');
      v.maximum = 10;
      v.initialValue = 0;
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);

      // Act
      calcVar.validateValue();

      // Assert
      expect(calcVar.textInputLogic.isWarning).toBe(false);
      expect(calcVar.textInputLogic.errorCode).toBe('');
    });

    it('should not warn when value exceeds range but no maximum is set', () => {
      // Arrange
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.initialValue = 0;
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);

      // Act
      calcVar.validateValue();

      // Assert
      expect(calcVar.textInputLogic.isWarning).toBe(false);
      expect(calcVar.textInputLogic.errorCode).toBe('');
    });
  });
});
