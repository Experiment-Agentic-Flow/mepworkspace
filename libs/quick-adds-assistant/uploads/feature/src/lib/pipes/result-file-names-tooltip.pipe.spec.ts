import { ResultFileNamesTooltipPipe } from './result-file-names-tooltip.pipe';

describe('ResultFileNamesTooltipPipe', () => {
  let pipe: ResultFileNamesTooltipPipe;

  beforeEach(() => {
    pipe = new ResultFileNamesTooltipPipe();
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

  it('should return empty string if array has one item', () => {
    expect(pipe.transform(['file1.csv'])).toBe('');
  });

  it('should return all but the first file name joined by comma if array has multiple items', () => {
    expect(pipe.transform(['file1.csv', 'file2.csv'])).toBe('file2.csv');
    expect(pipe.transform(['a', 'b', 'c'])).toBe('b, c');
  });
});
