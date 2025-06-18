import { DrawingFullNamePipe } from './drawing-full-name.pipe';

describe('DrawingFullNamePipe', () => {
  let pipe: DrawingFullNamePipe;

  beforeEach(() => {
    pipe = new DrawingFullNamePipe();
  });

  it('should return empty string when both parameters are null', () => {
    expect(pipe.transform(null, null)).toBe('');
  });

  it('should return empty string when both parameters are undefined', () => {
    expect(pipe.transform(undefined, undefined)).toBe('');
  });

  it('should return only name when numberText is not provided', () => {
    expect(pipe.transform(null, 'Test Drawing')).toBe('Test Drawing');
    expect(pipe.transform(undefined, 'Test Drawing')).toBe('Test Drawing');
    expect(pipe.transform('', 'Test Drawing')).toBe('Test Drawing');
  });

  it('should return formatted string when both numberText and name are provided', () => {
    expect(pipe.transform('A-123', 'Test Drawing')).toBe('A-123 - Test Drawing');
  });

  it('should return name when numberText is empty', () => {
    expect(pipe.transform('', 'Test Drawing')).toBe('Test Drawing');
  });  
  
  it('should return null when name is null or undefined', () => {
    expect(pipe.transform('A-123', null)).toBe(null);
    expect(pipe.transform('A-123', undefined)).toBe(undefined);
  });
  
  it('should return empty string when name is empty', () => {
    expect(pipe.transform('A-123', '')).toBe('');
  });
});
