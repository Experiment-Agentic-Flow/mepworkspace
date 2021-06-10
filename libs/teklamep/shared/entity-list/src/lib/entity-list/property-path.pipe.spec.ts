import { PropertyPathPipe } from './property-path.pipe';
import { using } from 'jasmine-test-cases';

describe('PropertyPathPipe', () => {
  it('create an instance', () => {
    const pipe = new PropertyPathPipe();
    expect(pipe).toBeTruthy();
  });

  using
    .cases([['asd'], 'test.test'], [1, 'test.test'], [{ item: 'a' }, ''])
    .it('invalid Input parameters', (value, path) => {
      const pipe = new PropertyPathPipe();

      const result = pipe.transform(value, path);

      expect(result).toEqual(value);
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
});
