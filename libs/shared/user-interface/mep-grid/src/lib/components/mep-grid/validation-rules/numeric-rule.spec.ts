import { createNumericRule } from './numeric-rule';

describe('NumericRule', () => {
  it('should provide default numeric rule', () => {
    const rule = createNumericRule();
    expect(rule.type).toEqual('numeric');
  });

  it('should maintain configured numeric rule over their defaults', () => {
    const rule = createNumericRule({
      message: 'Numeric Rule Message',
      ignoreEmptyValue: false,
    });
    expect(rule.type).toEqual('numeric');
    expect(rule.message).toEqual('Numeric Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
  });
});
