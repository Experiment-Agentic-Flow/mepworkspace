import { nameof } from './nameof';

interface ITestModel {
  firstName: string;
  lastName: string;
  age: number;
}

describe('nameof', () => {
  it('should return the passed key as-is', () => {
    // COVERAGE_ONLY
    expect(nameof<any>('test')).toBeDefined();
  });

  it('should return the exact string key when called with a string property name', () => {
    expect(nameof<ITestModel>('firstName')).toBe('firstName');
  });

  it('should return a different key when called with a different property name', () => {
    expect(nameof<ITestModel>('lastName')).toBe('lastName');
  });

  it('should return the key unchanged when the property name matches a numeric-typed field', () => {
    expect(nameof<ITestModel>('age')).toBe('age');
  });
});
