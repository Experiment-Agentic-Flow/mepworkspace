import { FormulasCalculatorStatus } from './formulas-calculator-status';

describe('FormulasCalculatorStatus', () => {
  it('should have None status', () => {
    expect(FormulasCalculatorStatus.None).toBe('none');
  });

  it('should have Loading status', () => {
    expect(FormulasCalculatorStatus.Loading).toBe('loading');
  });

  it('should have Calculating status', () => {
    expect(FormulasCalculatorStatus.Calculating).toBe('calculating');
  });
});
