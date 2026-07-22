import { createRequiredRule } from './required-rule';

describe('RequiredRule', () => {
  it('should provide default required rule', () => {
    const rule = createRequiredRule();
    expect(rule.type).toEqual('required');
  });

  it('should maintain configured required rule over their defaults', () => {
    const rule = createRequiredRule({
      message: 'Required Rule Message',
      trim: true,
    });
    expect(rule.type).toEqual('required');
    expect(rule.message).toEqual('Required Rule Message');
    expect(rule.trim).toBeTruthy();
  });
});
