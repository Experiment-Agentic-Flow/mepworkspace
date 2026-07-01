import { CustomTimeFormatPipe } from "./date-time.pipe";

describe('DateTimeFormatPipe', () => {
  let pipe: CustomTimeFormatPipe;

  beforeEach(() => {
    pipe = new CustomTimeFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format time correctly', () => {
    let transformSpy = jest.spyOn(pipe, 'transform');

    const result = (pipe).transform(90061);

    expect(transformSpy).toHaveBeenCalledWith(90061);
    expect(result).toBe('1d 1h 1m');
  });

  it('should return empty string when seconds is null', () => {
    const transformSpy = jest.spyOn(pipe, 'transform');
      
    const result = (pipe).transform(null as any);
      
    expect(transformSpy).toHaveBeenCalledWith(null);
    expect(result).toBe('0m');
  });
});