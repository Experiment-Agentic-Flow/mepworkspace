import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ExportProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { DownloadUtils } from '@hcworkspace/shared/utilities/download';
import { PdfAnnotator, PdfLoader, PdfUtils } from '@hcworkspace/shared/utilities/pdf';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ExportService, lib } from './export.service';

describe('ExportService', () => {
  let canvas: fabric.Canvas;

  let annotationsService: AnnotationsService;
  let downloadUtils: DownloadUtils;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let exportProcessor: ExportProcessor;
  let pdfAnnotator: PdfAnnotator;
  let pdfLoader: PdfLoader;
  let pdfUtils: PdfUtils;

  let mockAllDrawings: Drawing[];
  let mockAnnotationGroups: AnnotationGroup[];
  let jsPdfDoc: jsPDF;
  let mockZipObj: JSZip;

  beforeEach(() => {
    mockAllDrawings = [
      {
        id: 'drawing-1',
        name: 'drawing-1',
      },
      {
        id: 'drawing-2',
        name: 'drawing-2',
      },
    ] as Drawing[];

    mockAnnotationGroups = [
      { id: '1', annotations: [{ id: '111', type: 'circle' }] },
      { id: '2', annotations: [{ id: '222', type: 'line' }] },
      { id: '3', annotations: [{ id: '333', type: 'circle' }] },
    ] as AnnotationGroup[];

    jsPdfDoc = {
      save: jest.fn().mockName('jsPdfDoc.save'),
      output: jest.fn(() => 'document-output').mockName('jsPdfDoc.output'),
    } as any as jsPDF;

    annotationsService = MockService(AnnotationsService, {
      loadAnnotationsForDrawing() {
        return of(mockAnnotationGroups);
      },
    });

    canvas = {
      dispose: jest.fn() as any,
    } as fabric.Canvas;

    drawingsFacade = MockService(DrawingsFacade, { allActiveAndInactiveDrawings$: of(mockAllDrawings) });
    spyOnAllFunctions(drawingsFacade);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate: signal({ name: 'Test Estimate Name' } as Estimate),
    });

    exportProcessor = MockService(ExportProcessor);
    spyOnAllFunctions(exportProcessor);
    (exportProcessor.createCanvasForExport as jest.Mock).mockReturnValue(Promise.resolve(canvas));
    (exportProcessor.createCanvasForOverlayExport as jest.Mock).mockReturnValue(canvas);
    (exportProcessor.exportCanvasToPdf as jest.Mock).mockReturnValue(jsPdfDoc);

    pdfLoader = MockService(PdfLoader, {
      isSupported: true,
    });

    pdfUtils = MockService(PdfUtils);

    pdfAnnotator = MockService(PdfAnnotator);

    downloadUtils = MockService(DownloadUtils);
    spyOnAllFunctions(downloadUtils);
    spyOnAllFunctions(lib);
    mockZipObj = {
      generateAsync: jest.fn(() => Promise.resolve(<any>{})),
      file: jest.fn().mockName('JSZip.file'),
    } as JSZip;
    Object.assign(lib, {
      JSZip: jest.fn().mockImplementation(() => {
        return mockZipObj;
      }),
    });

    TestBed.configureTestingModule({
      providers: [
        ExportService,
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: DownloadUtils, useValue: downloadUtils },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: ExportProcessor, useValue: exportProcessor },
        { provide: PdfAnnotator, useValue: pdfAnnotator },
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: PdfUtils, useValue: pdfUtils },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  describe('exportDrawingsAsFiles', () => {
    it('should export multiple drawings and return an array of files', async () => {
      const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
      const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
      drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
      const service = TestBed.inject(ExportService);

      const files = await service.exportDrawingsAsFiles(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

      expect(files).toHaveLength(2);
      expect(files[0]).toBeInstanceOf(File);
      expect(files[0].name).toBe('drawing-1-name.pdf');
      expect(files[0].type).toBe('application/pdf');
      expect(files[1]).toBeInstanceOf(File);
      expect(files[1].name).toBe('drawing-2-name.pdf');
      expect(files[1].type).toBe('application/pdf');
      expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
        includeVerticalLengths: true,
      });
      expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, {
        includeVerticalLengths: true,
      });
    });

    it('should export pdf drawings and return an array of files', async () => {
      const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
      const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pdfPath: 'drawing-2.pdf' } as Drawing;
      drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
      const dimensions = { width: 100, height: 100 };
      jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
      const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
      (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
      const blob = { size: 1, type: 'application/pdf' } as Blob;
      jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
      const service = TestBed.inject(ExportService);

      const files = await service.exportDrawingsAsFiles(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

      expect(files).toHaveLength(2);
      expect(files[0]).toBeInstanceOf(File);
      expect(files[0].name).toBe('drawing-1-name.pdf');
      expect(files[0].type).toBe('application/pdf');
      expect(files[1]).toBeInstanceOf(File);
      expect(files[1].name).toBe('drawing-2-name.pdf');
      expect(files[1].type).toBe('application/pdf');
      expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions, {
        includeVerticalLengths: true,
      });
      expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, dimensions, {
        includeVerticalLengths: true,
      });
    });

    it('should include drawing number in file names', async () => {
      const drawing1: Drawing = {
        id: 'drawing-1',
        numberText: 'drawing-1-number',
        name: 'drawing-1-name',
        pdfPath: 'drawing-1.pdf',
      } as Drawing;
      drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1]);
      const dimensions = { width: 100, height: 100 };
      jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
      const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
      (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
      const blob = { size: 1, type: 'application/pdf' } as Blob;
      jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
      const service = TestBed.inject(ExportService);

      const files = await service.exportDrawingsAsFiles(['drawing-1'], { includeVerticalLengths: true });

      expect(files[0].name).toBe('drawing-1-number - drawing-1-name.pdf');
    });
  });

  describe('exportDrawings', () => {
    describe('multiple drawings', () => {
      beforeEach(() => {
        jest.spyOn(lib, 'saveAs').mockImplementation();
      });

      it('should export canvas to jpeg and save the zip when the drawings are not of type pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

        const mocksX = (exportProcessor.createCanvasForExport as jest.Mock).mock;
        const mocksY = (canvas.dispose as jest.Mock).mock;

        for (let i = 0; i < mocksX.calls.length; i++) {
          expect(mocksX.invocationCallOrder[i]).toBeLessThan(mocksY.invocationCallOrder[i]);
        }
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(lib.saveAs).toHaveBeenCalledWith(expect.anything(), 'Test Estimate Name.zip');
      });

      it('should export canvas to pdf and save the zip when the drawings are of type pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pdfPath: 'drawing-2.pdf' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const dimensions = { width: 100, height: 100 };
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, dimensions, {
          includeVerticalLengths: true,
        });
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing2.pdfPath, annotationsImage);
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(mockZipObj.file).toHaveBeenNthCalledWith(1, 'drawing-1-name.pdf', expect.any(File));
        expect(mockZipObj.file).toHaveBeenNthCalledWith(2, 'drawing-2-name.pdf', expect.any(File));
        expect(lib.saveAs).toHaveBeenCalledWith(expect.anything(), 'Test Estimate Name.zip');
      });

      it('should create File objects from blob output when the drawings are not of type pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

        const mocksX = (exportProcessor.createCanvasForExport as jest.Mock).mock;
        const mocksY = (canvas.dispose as jest.Mock).mock;

        for (let i = 0; i < mocksX.calls.length; i++) {
          expect(mocksX.invocationCallOrder[i]).toBeLessThan(mocksY.invocationCallOrder[i]);
        }
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(lib.saveAs).toHaveBeenCalledWith(expect.anything(), 'Test Estimate Name.zip');
      });

      it('should export canvas to pdf when drawing is of type pdf and export canvas to jpeg when drawing is not of type pdf and save the zip', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const dimensions = { width: 100, height: 100 };
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

        // expects pdf
        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions, {
          includeVerticalLengths: true,
        });
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(mockZipObj.file).toHaveBeenNthCalledWith(1, 'drawing-1-name.pdf', expect.any(File));

        // expects png
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(mockZipObj.file).toHaveBeenNthCalledWith(2, 'drawing-2-name.pdf', expect.any(File));

        // expects zip
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(lib.saveAs).toHaveBeenCalledWith(expect.anything(), 'Test Estimate Name.zip');
      });

      it('should throw error when zip file creation fails', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const dimensions = { width: 100, height: 100 };
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
        (mockZipObj.file as any as jest.Mock).mockImplementation(() => {
          throw Error('💣');
        });
        const service = TestBed.inject(ExportService);

        await expect(
          service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true })
        ).rejects.toThrow('💣');

        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions, {
          includeVerticalLengths: true,
        });
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
      });

      it('should include drawing number into exported file names', async () => {
        const drawing1: Drawing = {
          id: 'drawing-1',
          numberText: 'drawing-1-number',
          name: 'drawing-1-name',
          pdfPath: 'drawing-1.pdf',
        } as Drawing;
        const drawing2: Drawing = {
          id: 'drawing-2',
          numberText: 'drawing-2-number',
          name: 'drawing-2-name',
          pdfPath: 'drawing-2.pdf',
        } as Drawing;

        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const dimensions = { width: 100, height: 100 };
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));

        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));

        const blob = { size: 1, type: 'application/pdf' } as Blob;
        jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));

        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], { includeVerticalLengths: true });

        expect(mockZipObj.file).toHaveBeenNthCalledWith(1, 'drawing-1-number - drawing-1-name.pdf', expect.any(File));
        expect(mockZipObj.file).toHaveBeenNthCalledWith(2, 'drawing-2-number - drawing-2-name.pdf', expect.any(File));
      });
    });

    describe('single drawing', () => {
      it('should export canvas to pdf and save the pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        const dimensions = { width: 100, height: 100 };
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions, {
          includeVerticalLengths: true,
        });
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should export canvas to jpeg and save the pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should export canvas to png and save the pdf when pdf export fails', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.reject(Error('💣')));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should export canvas to jpeg and save the pdf when drawing rotated', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf', rotation: 15 } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, {
          includeVerticalLengths: true,
        });
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should export canvas to jpeg and save the pdf when drawing resulted from drawing compare', async () => {
        const drawing1 = {
          id: 'drawing-1',
          name: 'drawing-1-name',
          pdfPath: 'drawing-1.pdf',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should export canvas to jpeg and save the pdf when browser is too old ', async () => {
        const drawing1 = {
          id: 'drawing-1',
          numberText: 'drawing-1-number',
          name: 'drawing-1-name',
          pdfPath: 'drawing-1.pdf',
        } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1] as Drawing[]);
        // @ts-ignore overwriting read-only property
        pdfLoader.isSupported = false;
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
        expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      });

      it('should include drawing number into exported file name', async () => {
        const drawing1: Drawing = {
          id: 'drawing-1',
          numberText: 'drawing-1-number',
          name: 'drawing-1-name',
          pdfPath: 'drawing-1.pdf',
        } as Drawing;
        drawingsFacade.allActiveAndInactiveDrawings$ = of([drawing1]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], { includeVerticalLengths: true });

        const lastCallArgs = (downloadUtils.downloadFile as jest.Mock).mock.lastCall;
        const file = lastCallArgs[0];
        expect(file.name).toEqual('drawing-1-number - drawing-1-name.pdf');
      });
    });
  });

  describe('exportActiveDrawing', () => {
    it('should export canvas and desired annotations to jpeg and save the pdf', async () => {
      const service = TestBed.inject(ExportService);

      await service.exportDrawingWithAnnotations('drawing-1', [{ id: 'annotation-group-id' } as AnnotationGroup]);

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
      expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(
        { id: 'drawing-1', name: 'drawing-1' } as Drawing,
        [{ id: 'annotation-group-id' } as AnnotationGroup],
        {}
      );
    });

    it('should export canvas to pdf and save the pdf', async () => {
      drawingsFacade.allActiveAndInactiveDrawings$ = of([
        { id: 'drawing-1', numberText: 'drawing-1-number', name: 'drawing-name', pdfPath: 'drawing-1.pdf' } as Drawing,
      ]);

      jest.spyOn(pdfUtils, 'getDimensions').mockReturnValue(Promise.resolve({ width: 100, height: 100 }));

      (exportProcessor.getAnnotationsImage as jest.Mock).mockReturnValue(
        Promise.resolve({ width: 6300, height: 4500 } as HTMLImageElement)
      );

      const blob = { size: 1, type: 'application/pdf' } as Blob;
      jest.spyOn(pdfAnnotator, 'annotatePdf').mockReturnValue(Promise.resolve(blob));

      Object.assign(URL, {
        createObjectURL: jest.fn(),
      });
      jest.spyOn(URL, 'createObjectURL').mockReturnValue('url-to-blob');

      const service = TestBed.inject(ExportService);

      await service.exportDrawingWithAnnotations('drawing-1', [{ id: 'annotation-group-id' } as AnnotationGroup]);

      expect(downloadUtils.downloadFile).toHaveBeenCalledWith(expect.any(File));
      const lastCallArgs = (downloadUtils.downloadFile as jest.Mock).mock.lastCall;
      const file = lastCallArgs[0];
      expect(file.name).toEqual('drawing-1-number - drawing-name.pdf');
    });
  });

  describe('exportOverlays', () => {
    it('should call exportOverlay if the number of overlays to export is 1', async () => {
      const service = TestBed.inject(ExportService);
      jest.spyOn(service, 'exportOverlay').mockImplementation();
      const overlayMock = <any>[
        {
          name: 'test',
        },
      ];

      await service.exportOverlays(overlayMock);

      expect(service.exportOverlay).toHaveBeenCalledWith(overlayMock[0]);
    });

    it('should call exportMultipleOverlays if the number of overlays to export is over 1', async () => {
      const service = TestBed.inject(ExportService);
      jest.spyOn(service, 'exportMultipleOverlays').mockImplementation();
      const overlayMock = <any>[
        {
          name: 'test',
        },
        {
          name: 'test2',
        },
      ];

      await service.exportOverlays(overlayMock);

      expect(service.exportMultipleOverlays).toHaveBeenCalledWith(overlayMock);
    });
  });

  describe('exportOverlay', () => {
    it('should return result of processOverlay', async () => {
      const service = TestBed.inject(ExportService);
      const overlayMock = {
        name: 'test',
      } as DrawingOverlay;

      await service.exportOverlay(overlayMock);

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose as jest.Mock);
      expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlayMock);
    });
  });

  describe('exportMultipleOverlays', () => {
    it('should return result of processMultipleOverlays', async () => {
      const service = TestBed.inject(ExportService);
      const overlaysMock = [
        {
          name: 'test1',
        },
        {
          name: 'test2',
        },
      ] as DrawingOverlay[];

      await service.exportMultipleOverlays(overlaysMock);

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledTimes(2);
      expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlaysMock[0]);
      expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlaysMock[1]);
    });
  });
});
