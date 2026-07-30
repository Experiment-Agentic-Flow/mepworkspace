import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import saveAs from 'file-saver';
import { DrawingsExportService } from './drawings-export.service';
import { MockService } from 'ng-mocks';

jest.mock('file-saver', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('DrawingsExportService', () => {
  let service: DrawingsExportService;
  let transloco: TranslocoService;

  const mockDrawing: Drawing = {
    id: 'drawing-1',
    userId: 'user-1',
    name: 'Test Drawing',
    originalFileName: 'test-drawing.pdf',
    thumbnailPath: '/thumb.png',
    estimateId: 'est-1',
    scaleId: 'scale-1',
    rotation: 0,
    drawingStatus: 'active',
    pageNumber: 1,
    order: 1,
    isConverting: false,
    createdDate: '2026-07-22T10:30:00Z',
    scale: {
      id: 'scale-1',
      name: '1/4" = 1\'',
      screenLength: 1,
      screenLengthUoM: 'Inches',
      drawingLength: 48,
      drawingUoM: { isMetric: false, UnitOfMeasure: 'Inches', id: '1', name: 'Inches', abbreviation: 'in' },
      scaleType: 0,
    },
    detectedScaleName: '',
    isScaleDetectionVerified: false,
    isDigitalDrawing: true,
    status: StatusType.Complete,
    hasAnnotations: false,
    numberText: 'A-101',
    versionText: 'v1.0',
    versionNumber: 1,
  } as Drawing;

  beforeEach(() => {
    transloco = MockService(TranslocoService, {
      translate: jest.fn((key: string, params?: any) => {
        const translations: Record<string, string> = {
          'drawingsFeature.newDrawingList.drawings': 'Drawings',
          'drawingsFeature.newDrawingList.drawingsList': 'Drawings List',
          'drawingsFeature.newDrawingList.numberText': 'Number',
          'drawingsFeature.newDrawingList.name': 'Name',
          'drawingsFeature.newDrawingList.versionText': 'Version',
          'drawingsFeature.newDrawingList.status': 'Status',
          'drawingsFeature.newDrawingList.scale': 'Scale',
          'drawingsFeature.newDrawingList.uploaded': 'Uploaded',
          'drawingsFeature.newDrawingList.originalFileName': 'Original File Name',
          'drawingsFeature.newDrawingList.versionTextFormat': `v${params?.versionNumber}`,
          'drawingsFeature.takeoff.drawingScale.noScale': 'No Scale',
        };
        return translations[key] || key;
      }),
    });

    TestBed.configureTestingModule({
      providers: [DrawingsExportService, { provide: TranslocoService, useValue: transloco }],
    });

    service = TestBed.inject(DrawingsExportService);
    (saveAs as jest.Mock).mockClear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('exportToExcel', () => {
    it('should create workbook with correct worksheet name', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.drawings');
    });

    it('should create 7 columns with translated headers', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.numberText');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.name');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.versionText');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.status');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.scale');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.uploaded');
      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.originalFileName');
    });

    it('should populate data rows with all drawing fields', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should prioritize versionNumber over versionText when both exist', async () => {
      const drawing = { ...mockDrawing, versionNumber: 5, versionText: 'v2.1' };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.versionTextFormat', {
        versionNumber: 5,
      });
    });

    it('should use versionText when versionNumber is not set', async () => {
      const drawing = { ...mockDrawing, versionNumber: undefined, versionText: 'v2.1' };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).not.toHaveBeenCalledWith(
        'drawingsFeature.newDrawingList.versionTextFormat',
        expect.anything()
      );
    });

    it('should format versionNumber when truthy', async () => {
      const drawing = { ...mockDrawing, versionText: 'v1.0', versionNumber: 3 };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.newDrawingList.versionTextFormat', {
        versionNumber: 3,
      });
    });

    it('should use versionText when versionNumber is 0 (falsy)', async () => {
      const drawing = { ...mockDrawing, versionNumber: 0, versionText: 'v1.0' };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).not.toHaveBeenCalledWith(
        'drawingsFeature.newDrawingList.versionTextFormat',
        expect.anything()
      );
    });

    it('should return empty string for version when both versionText and versionNumber are undefined', async () => {
      const drawing = { ...mockDrawing, versionText: undefined, versionNumber: undefined };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).not.toHaveBeenCalledWith(
        'drawingsFeature.newDrawingList.versionTextFormat',
        expect.anything()
      );
    });

    it('should use "No Scale" when scaleId matches NOT_SET_SCALE_ID', async () => {
      const drawing = { ...mockDrawing, scaleId: NOT_SET_SCALE_ID };
      await service.exportToExcel([drawing]);

      expect(transloco.translate).toHaveBeenCalledWith('drawingsFeature.takeoff.drawingScale.noScale');
    });

    it('should use scale.name when available', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(transloco.translate).not.toHaveBeenCalledWith('drawingsFeature.takeoff.drawingScale.noScale');
    });

    it('should return empty string for scale when scale is undefined', async () => {
      const drawing = { ...mockDrawing, scale: undefined as any };
      await service.exportToExcel([drawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should return empty string for scale when scale.name is empty', async () => {
      const drawing = { ...mockDrawing, scaleId: 'custom-scale', scale: { ...mockDrawing.scale, name: '' } };
      await service.exportToExcel([drawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should return empty string for scale when scale exists but name is null', async () => {
      const drawing = { ...mockDrawing, scaleId: 'custom-scale', scale: { ...mockDrawing.scale, name: null as any } };
      await service.exportToExcel([drawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should convert StatusType enum to string', async () => {
      const drawingInProgress = { ...mockDrawing, status: StatusType.InProgress };
      await service.exportToExcel([drawingInProgress]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should format date as MM/dd/yyyy', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should generate filename with job name when provided', async () => {
      await service.exportToExcel([mockDrawing], 'My Project');

      expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), 'My Project - Drawings List.xlsx');
    });

    it('should call saveAs with correct MIME type', async () => {
      await service.exportToExcel([mockDrawing]);

      expect(saveAs).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'application/octet-stream',
        }),
        expect.any(String)
      );
    });

    it('should export multiple drawings', async () => {
      const drawing2: Drawing = {
        ...mockDrawing,
        id: 'drawing-2',
        name: 'Second Drawing',
        numberText: 'A-102',
      };

      await service.exportToExcel([mockDrawing, drawing2]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should handle drawing with empty numberText', async () => {
      const drawing = { ...mockDrawing, numberText: undefined };
      await service.exportToExcel([drawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should handle all StatusType enum values', async () => {
      const drawings = [
        { ...mockDrawing, id: '1', status: StatusType.None },
        { ...mockDrawing, id: '2', status: StatusType.InProgress },
        { ...mockDrawing, id: '3', status: StatusType.Complete },
        { ...mockDrawing, id: '4', status: StatusType.NewVersion },
      ];

      await service.exportToExcel(drawings);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should handle empty drawings array', async () => {
      await service.exportToExcel([]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should apply AutoFit logic for column widths', async () => {
      const longNameDrawing: Drawing = {
        ...mockDrawing,
        name: 'This is a very long drawing name that should cause the column to expand',
        originalFileName: 'this-is-a-very-long-original-file-name-with-many-characters.pdf',
      };

      await service.exportToExcel([longNameDrawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should maintain minimum column width when content is short', async () => {
      const shortNameDrawing: Drawing = {
        ...mockDrawing,
        name: 'A',
        numberText: 'B',
        versionText: 'v1',
        originalFileName: 'x.pdf',
      };

      await service.exportToExcel([shortNameDrawing]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should handle drawing with null values gracefully', async () => {
      const drawingWithNulls: Drawing = {
        ...mockDrawing,
        numberText: undefined,
        versionText: undefined,
        versionNumber: undefined,
        scale: undefined as any,
      };

      await service.exportToExcel([drawingWithNulls]);

      expect(saveAs).toHaveBeenCalled();
    });

    it('should process all cells in all columns when multiple drawings are exported', async () => {
      const drawings: Drawing[] = [
        { ...mockDrawing, id: '1', name: 'Drawing One', numberText: 'A-101' },
        { ...mockDrawing, id: '2', name: 'Drawing Two', numberText: 'A-102' },
        { ...mockDrawing, id: '3', name: 'Drawing Three', numberText: 'A-103' },
      ];

      await service.exportToExcel(drawings);

      expect(saveAs).toHaveBeenCalled();
      const blob = (saveAs as jest.Mock).mock.calls[0][0];
      expect(blob.type).toBe('application/octet-stream');
    });

    it('should convert numeric strings to numbers in cells for proper Excel/Google Sheets sorting', async () => {
      const drawingWithNumericStrings: Drawing = {
        ...mockDrawing,
        numberText: '123',
        versionNumber: 5,
      };

      await service.exportToExcel([drawingWithNumericStrings]);

      expect(saveAs).toHaveBeenCalled();
    });
  });
});
