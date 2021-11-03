import { PropertyPathPipe } from './property-path.pipe';
import { using } from 'jasmine-test-cases';

describe('PropertyPathPipe', () => {
  it('create an instance', () => {
    const pipe = new PropertyPathPipe();
    expect(pipe).toBeTruthy();
  });

  using
    .cases([['asd'], 'test.test'], [1, 'test.test'], [{ item: 'a' }, ''], ['test', 'test'])
    .it('invalid Input parameters', (value, path) => {
      const pipe = new PropertyPathPipe();

      const result = pipe.transform(value, path);

      expect(result).toEqual(value);
    });

  it('unknown value', () => {
    const expectedValue = 'Unknown';
    const value = { item: expectedValue };
    const path = 'test';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });

  it('single path composition', () => {
    const expectedValue = 'test';
    const value = { item: expectedValue };
    const path = 'item';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });

  it('multiple path composition', () => {
    const expectedValue = 'test';
    const value = { item: { value: expectedValue } };
    const path = 'item.value';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });

  it('multiple path composition with array', () => {
    const expectedValue = 'test';
    const value = { item: [{ value: expectedValue }] };
    const path = 'item[0].value';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });

  it('multiple path composition with array at the end', () => {
    const expectedValue = 'test';
    const value = { item: { value: [expectedValue] } };
    const path = 'item.value[0]';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });

  it('multiple path composition with array and property', () => {
    const expectedValue = 'test';
    const value = { item: [{ prop: 'testProp', value: expectedValue }] };
    const path = 'item[prop=testProp].value';
    const pipe = new PropertyPathPipe();

    const result = pipe.transform(value, path);

    expect(result).toEqual(expectedValue);
  });
});
