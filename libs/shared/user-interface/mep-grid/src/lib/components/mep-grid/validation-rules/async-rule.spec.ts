import { createAsyncRule } from './async-rule';

describe('AsyncRule', () => {
  it('should provide default async rule', () => {
    const rule = createAsyncRule();
    expect(rule.type).toEqual('async');
  });

  it('should maintain configured async rule over their defaults', () => {
    const callback = () => Promise.resolve({});
    const rule = createAsyncRule({
      message: 'Async Rule Message',
      ignoreEmptyValue: false,
      reevaluate: true,
      validationCallback: callback,
    });
    expect(rule.type).toEqual('async');
    expect(rule.message).toEqual('Async Rule Message');
    expect(rule.ignoreEmptyValue).toBeFalsy();
    expect(rule.reevaluate).toBeTruthy();
    expect(rule.validationCallback).toEqual(callback);
  });
});
