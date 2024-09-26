import { SliceAfterLastPeriodPipe } from './slice-after-last-period.pipe';

describe('SliceAfterPeriodPipe', () => {
  let pipe: SliceAfterLastPeriodPipe;

  beforeEach(() => {
    pipe = new SliceAfterLastPeriodPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return the entire string if no period is present', () => {
    const result = pipe.transform('exampleStringWithoutPeriod');
    expect(result).toBe('exampleStringWithoutPeriod');
  });

  it('should return an empty string if the input is an empty string', () => {
    const result = pipe.transform('');
    expect(result).toBe('');
  });

  it('should handle multiple periods correctly', () => {
    const result = pipe.transform('example.string.with.multiple.periods');
    expect(result).toBe('example.string.with.multiple');
  });

  it('should handle a period at the beginning of the string', () => {
    const result = pipe.transform('.example');
    expect(result).toBe('');
  });

  it('should handle a period at the end of the string', () => {
    const result = pipe.transform('example.');
    expect(result).toBe('example');
  });
});