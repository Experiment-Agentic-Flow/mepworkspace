import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

describe('FormulasCalculatorVariable', () => {
  describe('initialization', () => {
    it('should initialize choicesSearchProvider when variable has choices', () => {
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
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.choicesSearchProvider).toBeDefined();
    });
  });

  describe('id', () => {
    it('should return empty string when id is undefined', () => {
      const v = new Variable('', 'A', 'EA');
      (v as any).id = undefined;
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.id()).toBe('');
    });

    it('should return the variable id when id is set', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.note = 'hello';
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.id()).toBe('v1');
      expect(calcVar.variable).toBe(v);
    });
  });

  describe('toolTip', () => {
    it('should return empty string when note is undefined', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.toolTip()).toBe('');
    });

    it('should return the variable note when note is set', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.note = 'hello';
      const calcVar = new FormulasCalculatorVariable(v);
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
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.hasChoices()).toBe(true);
    });

    it('should return false when variable has no choices', () => {
      const v = new Variable('v1', 'A', 'EA');
      (v as any).choices = null;
      const calcVar = new FormulasCalculatorVariable(v);
      expect(calcVar.hasChoices()).toBe(false);
    });
  });

  describe('validateValue', () => {
    it('should set warning with minimum error args when value is below minimum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new FormulasCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
      expect(calcVar.textInputLogic.errorArgs).toEqual({ minimum: 5 });
    });

    it('should set warning with maximum error args when value is above maximum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new FormulasCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
      expect(calcVar.textInputLogic.errorArgs).toEqual({ maximum: 10 });
    });

    it('should clear errors and warning when value is in range', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new FormulasCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(7);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(false);
      expect(calcVar.textInputLogic.errorCode).toBe('');
    });

    it('should not warn when no minimum is set and value is below maximum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new FormulasCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(false);
      expect(calcVar.textInputLogic.errorCode).toBe('');
    });

    it('should not warn when no maximum is set and value is above minimum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.initialValue = 0;

      const calcVar = new FormulasCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(false);
      expect(calcVar.textInputLogic.errorCode).toBe('');
    });
  });
});
