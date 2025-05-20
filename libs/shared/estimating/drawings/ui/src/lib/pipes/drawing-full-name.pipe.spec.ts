import { DrawingFullNamePipe } from './drawing-full-name.pipe';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';


describe('DrawingFullNamePipe', () => {
  let pipe: DrawingFullNamePipe;

  beforeEach(() => {
    pipe = new DrawingFullNamePipe();
  });

  it('should return empty string when drawing is null', () => {
    expect(pipe.transform(null)).toBe('');
  });

  it('should return empty string when drawing is undefined', () => {
    expect(pipe.transform(undefined)).toBe('');
  });

  it('should return only name when numberText is not provided', () => {
    const drawing = { name: 'Test Drawing' } as Drawing;
    expect(pipe.transform(drawing)).toBe('Test Drawing');
  });

  it('should return formatted string when both numberText and name are provided', () => {
    const drawing = { numberText: 'A-123', name: 'Test Drawing' } as Drawing;
    expect(pipe.transform(drawing)).toBe('A-123 - Test Drawing');
  });

  it('should handle empty numberText', () => {
    const drawing = { numberText: '', name: 'Test Drawing' } as Drawing;
    expect(pipe.transform(drawing)).toBe('Test Drawing');
  });
});
