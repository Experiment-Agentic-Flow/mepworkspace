import { createEmailRule } from './email-rule';

describe('EmailRule', () => {
  it('should provide default email rule', () => {
    const rule = createEmailRule();
    expect(rule.type).toEqual('email');
  });

  it('should maintain configured email rule over their defaults', () => {
    const rule = createEmailRule({
      message: 'Email Rule Message',
      ignoreEmptyValue: false,
    });
    expect(rule.type).toEqual('email');
    expect(rule.message).toEqual('Email Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
  });
});
