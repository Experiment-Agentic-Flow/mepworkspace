import { CustomTimeFormatPipe } from './date-time.pipe';

describe('DateTimeFormatPipe', () => {
  let pipe: CustomTimeFormatPipe;

  beforeEach(() => {
    jest.resetAllMocks();
    pipe = new CustomTimeFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format days, hours and minutes when all are non-zero', () => {
    const seconds = 90061;
    const result = pipe.transform(seconds);

    expect(result).toBe('1d 1h 1m');
  });

  it('should return only minutes when days and hours are zero', () => {
    const seconds = 120;
    const result = pipe.transform(seconds);

    expect(result).toBe('2m');
  });

  it('should format hours and minutes when days are zero', () => {
    const seconds = 3661;
    const result = pipe.transform(seconds);

    expect(result).toBe('1h 1m');
  });

  it('should rollover 60 rounded minutes to the next hour', () => {
    const seconds = 7170;
    const result = pipe.transform(seconds);

    expect(result).toBe('2h 0m');
  });

  it('should rollover to next day when hours reach 24 after minute rollover', () => {
    const seconds = 86370;
    const result = pipe.transform(seconds);

    expect(result).toBe('1d 0m');
  });

  it('should return 0m when seconds value is falsy', () => {
    const result = pipe.transform(null as any);

    expect(result).toBe('0m');
  });
});
