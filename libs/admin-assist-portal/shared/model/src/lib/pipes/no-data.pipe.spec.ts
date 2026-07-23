import { NoDataPipe } from './no-data.pipe';

describe('NoDataPipe', () => {
  let pipe: NoDataPipe;

  beforeEach(() => {
    pipe = new NoDataPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  ['case1', '  case2', 'case3   ', '  case4  '].forEach((value) => {
    it(`should return the trimmed data when data is ${value}`, () => {
      const result = pipe.transform(value);
      expect(result).toBe(value.trim());
    });
  });

  [null, undefined, '', '  '].forEach((value) => {
    it(`should return a default info message when data is ${value}`, () => {
      const result = pipe.transform(value);
      expect(result).toBe('No data available');
    });
  });
});
