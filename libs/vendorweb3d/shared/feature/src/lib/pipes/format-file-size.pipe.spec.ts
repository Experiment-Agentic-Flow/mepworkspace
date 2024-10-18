import { FormatFileSizePipe } from './format-file-size.pipe';

describe('FormatFileSizePipe', () => {
  let pipe: FormatFileSizePipe;

  beforeEach(() => {
    pipe = new FormatFileSizePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return "0 bytes" for 0 bytes input', () => {
    const result = pipe.transform(0);
    expect(result).toBe('0 bytes');
  });

  it('should format bytes correctly', () => {
    const result = pipe.transform(512); // Less than 1 KB
    expect(result).toBe('512 bytes');
  });

  it('should format KB correctly', () => {
    const result = pipe.transform(1024); // 1 KB
    expect(result).toBe('1 KB');
  });

  it('should format MB correctly', () => {
    const result = pipe.transform(1048576); // 1 MB (1024 * 1024)
    expect(result).toBe('1 MB');
  });

  it('should format GB correctly', () => {
    const result = pipe.transform(1073741824); // 1 GB (1024 * 1024 * 1024)
    expect(result).toBe('1 GB');
  });

  it('should format TB correctly', () => {
    const result = pipe.transform(1099511627776); // 1 TB (1024 * 1024 * 1024 * 1024)
    expect(result).toBe('1 TB');
  });

  it('should handle large precision values', () => {
    const result = pipe.transform(1234567890, 3); // 1.150 GB with 3 decimal places
    expect(result).toBe('1.15 GB');
  });

  it('should handle non-numeric or infinite values', () => {
    const result = pipe.transform(NaN);
    expect(result).toBe('???');
  });

  it('should return "???" for non-finite values', () => {
    const result = pipe.transform(Infinity);
    expect(result).toBe('???');
  });

  it('should use default precision of 1 if not provided', () => {
    const result = pipe.transform(1500); // 1.46 KB with default precision of 1
    expect(result).toBe('1.5 KB');
  });
});
