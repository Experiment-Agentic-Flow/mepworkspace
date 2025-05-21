import { DrawingRename } from '@hcworkspace/shared/estimating/auto-rename/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DrawingFullNamePipe } from './drawing-full-name.pipe';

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

  describe('with Drawing input', () => {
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

  describe('with DrawingRename input', () => {
    it('should return only originalDrawingName when originalNumberText is not provided', () => {
      const drawingRename = { originalDrawingName: 'Rename Drawing' } as DrawingRename;
      expect(pipe.transform(drawingRename)).toBe('Rename Drawing');
    });

    it('should return formatted string when both originalNumberText and originalDrawingName are provided', () => {
      const drawingRename = { originalNumberText: 'B-456', originalDrawingName: 'Rename Drawing' } as DrawingRename;
      expect(pipe.transform(drawingRename)).toBe('B-456 - Rename Drawing');
    });

    it('should handle empty originalNumberText', () => {
      const drawingRename = { originalNumberText: '', originalDrawingName: 'Rename Drawing' } as DrawingRename;
      expect(pipe.transform(drawingRename)).toBe('Rename Drawing');
    });
  });
});
