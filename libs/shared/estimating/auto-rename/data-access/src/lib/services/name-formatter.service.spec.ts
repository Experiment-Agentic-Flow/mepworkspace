import { TestBed } from '@angular/core/testing';
import { AutoRenameResult, ExtractedImageText } from '@hcworkspace/shared/estimating/auto-rename/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { NameFormatterService } from './name-formatter.service';

describe('NameFormatterService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [NameFormatterService],
    })
  );

  it('should be created', () => {
    const service = TestBed.inject(NameFormatterService);
    expect(service).toBeTruthy();
  });

  it('should format OCRDrawingResults with valid data', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'DrawingA', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['DrawingA', 'Sheet1'], imageUrl: 'img1.png' },
      { extractedTexts: ['DrawingB'], imageUrl: 'img2.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'DrawingA', sheetNumber: 'Sheet1', imageUrl: 'img1.png' },
      { name: '', sheetNumber: '', imageUrl: 'img2.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with duplicate name in omitted drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'DrawingA', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'DrawingB', pngPath: 'img2.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['DrawingA', 'Sheet1'], imageUrl: 'img2.png' },
      { extractedTexts: ['DrawingB'], imageUrl: 'img3.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'DrawingA (1)', sheetNumber: 'Sheet1', imageUrl: 'img2.png' },
      { name: '', sheetNumber: '', imageUrl: 'img3.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with duplicate name in extracted drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'DrawingA', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'DrawingB', pngPath: 'img2.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['Drawing', 'Sheet1'], imageUrl: 'img1.png' },
      { extractedTexts: ['Drawing', 'Sheet1'], imageUrl: 'img2.png' },
      { extractedTexts: ['DrawingB'], imageUrl: 'img3.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'Drawing (1)', sheetNumber: 'Sheet1', imageUrl: 'img1.png' },
      { name: 'Drawing', sheetNumber: 'Sheet1', imageUrl: 'img2.png' },
      { name: '', sheetNumber: '', imageUrl: 'img3.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with duplicate name in both omitted and extracted drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'Drawing', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'Drawing (1)', pngPath: 'img2.png', isDigitalDrawing: true },
      { name: 'Drawing (1) (2)', pngPath: 'img3.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img4.png', isDigitalDrawing: true },
      { name: 'DrawingD', pngPath: 'img5.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['Drawing', 'Sheet1'], imageUrl: 'img1.png' },
      { extractedTexts: ['Drawing (1)', 'Sheet2'], imageUrl: 'img2.png' },
      { extractedTexts: ['Drawing (1)', 'Sheet3'], imageUrl: 'img3.png' },
      { extractedTexts: ['Drawing', 'Sheet4'], imageUrl: 'img4.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'Drawing (2)', sheetNumber: 'Sheet1', imageUrl: 'img1.png' },
      { name: 'Drawing (1) (1)', sheetNumber: 'Sheet2', imageUrl: 'img2.png' },
      { name: 'Drawing (1)', sheetNumber: 'Sheet3', imageUrl: 'img3.png' },
      { name: 'Drawing', sheetNumber: 'Sheet4', imageUrl: 'img4.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with extractedTexts drawing name or sheet number empty', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'DrawingA', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['DrawingA'], imageUrl: 'img1.png' },
      { extractedTexts: ['Sheet2'], imageUrl: 'img2.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: '', sheetNumber: '', imageUrl: 'img1.png' },
      { name: '', sheetNumber: '', imageUrl: 'img2.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with omitted physical drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'DrawingA', pngPath: 'img1.png', isDigitalDrawing: false },
      { name: 'DrawingB', pngPath: 'img2.png', isDigitalDrawing: false },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
      { name: 'DrawingD', pngPath: 'img4.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['DrawingA', 'Sheet1'], imageUrl: 'img3.png' },
      { extractedTexts: ['DrawingB', 'Sheet2'], imageUrl: 'img4.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'DrawingA', sheetNumber: 'Sheet1', imageUrl: 'img3.png' },
      { name: 'DrawingB', sheetNumber: 'Sheet2', imageUrl: 'img4.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });
});
