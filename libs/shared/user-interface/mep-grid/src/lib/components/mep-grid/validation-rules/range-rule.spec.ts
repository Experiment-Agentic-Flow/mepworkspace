import { createRangeRule } from './range-rule';

describe('RangeRule', () => {
  it('should provide default range rule', () => {
    const rule = createRangeRule();
    expect(rule.type).toEqual('range');
  });

  it('should maintain configured range rule over their defaults', () => {
    const rule = createRangeRule({
      message: 'Range Rule Message',
      ignoreEmptyValue: false,
      min: 0,
      max: 100,
      reevaluate: true,
    });
    expect(rule.type).toEqual('range');
    expect(rule.message).toEqual('Range Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.min).toEqual(0);
    expect(rule.max).toEqual(100);
    expect(rule.reevaluate).toBeTruthy();
  });
});
