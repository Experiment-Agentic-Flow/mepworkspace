import { createCompareRule } from './compare-rule';

describe('CompareRule', () => {
  it('should provide default compare rule', () => {
    const rule = createCompareRule();
    expect(rule.type).toEqual('compare');
  });

  it('should maintain configured compare rule over their defaults', () => {
    const rule = createCompareRule({
      message: 'Compare Rule Message',
      ignoreEmptyValue: false,
      reevaluate: true
    });
    expect(rule.type).toEqual('compare');
    expect(rule.message).toEqual('Compare Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.reevaluate).toBeTruthy();
  });
});
