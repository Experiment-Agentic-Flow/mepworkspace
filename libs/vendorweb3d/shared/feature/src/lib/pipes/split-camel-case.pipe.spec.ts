import { SplitCamelCasePipe } from './split-camel-case.pipe';

describe('CamelCaseSplitPipe', () => {
  let pipe: SplitCamelCasePipe;

  beforeEach(() => {
    pipe = new SplitCamelCasePipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should split camelCase words with a single uppercase letter', () => {
    expect(pipe.transform('camelCase')).toBe('camel Case');
  });

  it('should split multiple camelCase words', () => {
    expect(pipe.transform('thisIsATest')).toBe('this Is A Test');
  });

  it('should handle strings with no uppercase letters', () => {
    expect(pipe.transform('lowercase')).toBe('lowercase');
  });

  it('should handle strings that are already separated by spaces', () => {
    expect(pipe.transform('already separated')).toBe('already separated');
  });

  it('should handle consecutive uppercase letters correctly', () => {
    expect(pipe.transform('testAPIValue')).toBe('test API Value');
  });

  it('should handle words separated by symbols', () => {
    expect(pipe.transform('Conduit&PipeFittings')).toBe('Conduit & Pipe Fittings');
  });

  it('should handle an empty string', () => {
    expect(pipe.transform('')).toBe('');
  });

  it('should handle null input gracefully', () => {
    expect(pipe.transform(null)).toBeNull();
  });

  it('should handle undefined input gracefully', () => {
    expect(pipe.transform(undefined)).toBeUndefined();
  });
});
