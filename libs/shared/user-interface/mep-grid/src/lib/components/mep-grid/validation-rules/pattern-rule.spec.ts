import { createPatternRule } from './pattern-rule';

describe('PatternRule', () => {
  it('should provide default pattern rule', () => {
    const rule = createPatternRule();
    expect(rule.type).toEqual('pattern');
  });

  it('should maintain configured pattern rule over their defaults', () => {
    const rule = createPatternRule({
      message: 'Pattern Rule Message',
      ignoreEmptyValue: false,
      pattern: 'Pattern String',
    });
    expect(rule.type).toEqual('pattern');
    expect(rule.message).toEqual('Pattern Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.pattern).toEqual('Pattern String');
  });
});
