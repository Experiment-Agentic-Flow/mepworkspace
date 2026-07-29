import { CommaSeparatorPipe } from './comma-separator.pipe';

describe('CommaSeparatorPipe', () => {
  let pipe: CommaSeparatorPipe;

  beforeEach(() => {
    pipe = new CommaSeparatorPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  [['case1', 'case2', 'case3']].forEach((value) => {
    it(`should return the trimmed data when data is ${value}`, () => {
      const result = pipe.transform(value);
      expect(result).toBe('case1, case2, case3');
    });
  });

  it(`should return a default info message when data the array is empty`, () => {
    const result = pipe.transform([]);
    expect(result).toBe('No data available');
  });
});
