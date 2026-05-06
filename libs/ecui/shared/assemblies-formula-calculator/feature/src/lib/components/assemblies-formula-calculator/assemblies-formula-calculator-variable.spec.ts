import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { AssembliesFormulaCalculatorVariable } from './assemblies-formula-calculator-variable';

describe('AssembliesFormulaCalculatorVariable', () => {
  describe('constructor', () => {
    it('constructor initializes choicesSearchProvider when variable has choices', () => { // COVERAGE_ONLY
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
    it('id computed signal returns empty string when id is undefined', () => {
      const v = new Variable('', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.id()).toBe('');
    });
  });

  describe('toolTip', () => {
    it('toolTip computed signal returns empty string when note is undefined', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.toolTip()).toBe('');
    });
  });

  describe('hasChoices', () => {
    it('hasChoices computed signal returns true when variable has choices', () => {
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
    });

    it('hasChoices computed signal returns false when variable has no choices', () => {
      const v = new Variable('v1', 'A', 'EA');
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.hasChoices()).toBe(false);
    });
  });

  describe('validateValue', () => {
    it('validateValue warns below minimum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode);
    });

    it('validateValue warns above maximum', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(true);
      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode);
    });

    it('validateValue clears errors when in range', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(7);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.errorCode).toBe('');
    });

    it('validateValue does not warn when no minimum is set', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.maximum = 10;
      v.initialValue = 0;

      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(1);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(false);
    });

    it('validateValue does not warn when no maximum is set', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.minimum = 5;
      v.initialValue = 0;

      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      calcVar.textInputLogic.setValueDirect(20);
      calcVar.validateValue();

      expect(calcVar.textInputLogic.isWarning).toBe(false);
    });
  });

  describe('general', () => {
    it('id and toolTip computed signals are stable', () => {
      const v = new Variable('v1', 'A', 'EA');
      v.note = 'hello';
      const calcVar = new AssembliesFormulaCalculatorVariable(v);
      expect(calcVar.id()).toBe('v1');
      expect(calcVar.toolTip()).toBe('hello');
    });
  });
});
