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
      { name: 'Sheet1 - DrawingA', imageUrl: 'img1.png' },
      { name: '', imageUrl: 'img2.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with duplicate name in omitted drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'Sheet1 - DrawingA', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'DrawingB', pngPath: 'img2.png', isDigitalDrawing: true },
      { name: 'DrawingC', pngPath: 'img3.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['DrawingA', 'Sheet1'], imageUrl: 'img2.png' },
      { extractedTexts: ['DrawingB'], imageUrl: 'img3.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'Sheet1 - DrawingA (1)', imageUrl: 'img2.png' },
      { name: '', imageUrl: 'img3.png' },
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
      { name: 'Sheet1 - Drawing (1)', imageUrl: 'img1.png' },
      { name: 'Sheet1 - Drawing', imageUrl: 'img2.png' },
      { name: '', imageUrl: 'img3.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });

  it('should format OCRDrawingResults with duplicate name in both omitted and extracted drawings', () => {
    const service = TestBed.inject(NameFormatterService);

    const drawings = [
      { name: 'Sheet1 - Drawing', pngPath: 'img1.png', isDigitalDrawing: true },
      { name: 'Sheet1 - Drawing (1)', pngPath: 'img2.png', isDigitalDrawing: true },
      { name: 'Sheet1 - Drawing (1) (2)', pngPath: 'img3.png', isDigitalDrawing: true },
      { name: 'Sheet1 - DrawingC', pngPath: 'img4.png', isDigitalDrawing: true },
      { name: 'Sheet1 - DrawingD', pngPath: 'img5.png', isDigitalDrawing: true },
    ] as Drawing[];

    const extractedDrawings: ExtractedImageText[] = [
      { extractedTexts: ['Drawing', 'Sheet1'], imageUrl: 'img1.png' },
      { extractedTexts: ['Drawing (1)', 'Sheet1'], imageUrl: 'img2.png' },
      { extractedTexts: ['Drawing (1)', 'Sheet1'], imageUrl: 'img3.png' },
      { extractedTexts: ['Drawing', 'Sheet1'], imageUrl: 'img4.png' },
    ];

    const expectedResults: AutoRenameResult[] = [
      { name: 'Sheet1 - Drawing (2)', imageUrl: 'img1.png' },
      { name: 'Sheet1 - Drawing (1) (1)', imageUrl: 'img2.png' },
      { name: 'Sheet1 - Drawing (1)', imageUrl: 'img3.png' },
      { name: 'Sheet1 - Drawing', imageUrl: 'img4.png' },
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
      { name: '', imageUrl: 'img1.png' },
      { name: '', imageUrl: 'img2.png' },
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
      { name: 'Sheet1 - DrawingA', imageUrl: 'img3.png' },
      { name: 'Sheet2 - DrawingB', imageUrl: 'img4.png' },
    ];

    const formattedResults = service.formatOCRDrawingsResults(extractedDrawings, drawings);
    expect(formattedResults).toEqual(expectedResults);
  });
});
