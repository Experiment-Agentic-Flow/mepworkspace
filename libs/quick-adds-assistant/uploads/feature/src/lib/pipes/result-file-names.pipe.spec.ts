import { ResultFileNamesPipe } from './result-file-names.pipe';

describe('ResultFileNamesPipe', () => {
  let pipe: ResultFileNamesPipe;

  beforeEach(() => {
    pipe = new ResultFileNamesPipe();
  });

  it('should return empty string if input is null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('should return empty string if input is undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return empty string if input is not an array', () => {
    expect(pipe.transform('not-an-array' as any)).toBe('');
  });

  it('should return empty string if input is an empty array', () => {
    expect(pipe.transform([])).toBe('');
  });

  it('should return the file name if array has one item', () => {
    expect(pipe.transform(['file1.csv'])).toBe('file1.csv');
  });

  it('should return formatted string if array has multiple items', () => {
    expect(pipe.transform(['file1.csv', 'file2.csv'])).toBe('file1.csv, + 1');
    expect(pipe.transform(['a', 'b', 'c'])).toBe('a, + 2');
  });
});
