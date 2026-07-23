import { createCustomRule } from './custom-rule';

describe('CustomRule', () => {
  it('should provide default custom rule', () => {
    const rule = createCustomRule();
    expect(rule.type).toEqual('custom');
  });

  it('should maintain configured custom rule over their defaults', () => {
    const callback = () => false;
    const rule = createCustomRule({
      message: 'Custom Rule Message',
      ignoreEmptyValue: false,
      reevaluate: true,
      validationCallback: callback,
    });
    expect(rule.type).toEqual('custom');
    expect(rule.message).toEqual('Custom Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.reevaluate).toBeTruthy();
    expect(rule.validationCallback).toEqual(callback);
  });
});
