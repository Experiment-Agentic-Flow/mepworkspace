import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

describe('FormulasCalculatorVariable', () => {
  it('id and toolTip getters are stable', () => {
    const v = new Variable('v1', 'A', 'EA');
    v.note = 'hello';
    const calcVar = new FormulasCalculatorVariable(v);
    expect(calcVar.id).toBe('v1');
    expect(calcVar.toolTip).toBe('hello');
  });

  it('validateValue warns below minimum', () => {
    const v = new Variable('v1', 'A', 'EA');
    v.minimum = 5;
    v.maximum = 10;
    v.initialValue = 0;

    const calcVar = new FormulasCalculatorVariable(v);
    calcVar.textInputLogic.setValueDirect(1);
    calcVar.validateValue();

    expect(calcVar.textInputLogic.isWarning).toBe(true);
    expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
  });

  it('validateValue warns above maximum', () => {
    const v = new Variable('v1', 'A', 'EA');
    v.minimum = 5;
    v.maximum = 10;
    v.initialValue = 0;

    const calcVar = new FormulasCalculatorVariable(v);
    calcVar.textInputLogic.setValueDirect(20);
    calcVar.validateValue();

    expect(calcVar.textInputLogic.isWarning).toBe(true);
    expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
  });

  it('validateValue clears errors when in range', () => {
    const v = new Variable('v1', 'A', 'EA');
    v.minimum = 5;
    v.maximum = 10;
    v.initialValue = 0;

    const calcVar = new FormulasCalculatorVariable(v);
    calcVar.textInputLogic.setValueDirect(7);
    calcVar.validateValue();

    expect(calcVar.textInputLogic.errorCode).toBe('');
  });
});
