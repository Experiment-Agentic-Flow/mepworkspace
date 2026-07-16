import { createStringLengthRule } from './string-length-rule';

describe('StringLengthRule', () => {
  it('should provide default range rule', () => {
    const rule = createStringLengthRule();
    expect(rule.type).toEqual('stringLength');
  });

  it('should maintain configured range rule over their defaults', () => {
    const rule = createStringLengthRule({
      message: 'StringLength Rule Message',
      ignoreEmptyValue: false,
      max: 100,
      min: 0,
      trim: true,
    });
    expect(rule.type).toEqual('stringLength');
    expect(rule.message).toEqual('StringLength Rule Message');
    expect(rule.trim).toBeTruthy();
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.max).toEqual(100);
    expect(rule.min).toEqual(0);
  });
});
