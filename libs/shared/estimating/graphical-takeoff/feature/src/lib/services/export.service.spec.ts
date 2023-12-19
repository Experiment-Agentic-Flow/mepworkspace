import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { DownloadUtils } from '@hcworkspace/shared/utilities/download';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { PdfAnnotator } from 'libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/pdf/pdf-annotator';
import { PdfLoader } from 'libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/pdf/pdf-loader';
import { PdfUtils } from 'libs/shared/estimating/graphical-takeoff/data-access/src/lib/framework/pdf/pdf-utils';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ExportProcessor } from './export.processor';
import { ExportService, libs } from './export.service';

describe('ExportService', () => {
  let canvas: fabric.Canvas;
  let annotationsService: AnnotationsService;
  let drawingsFacade: DrawingsFacade;
  let downloadUtils: DownloadUtils;
  let exportProcessor: ExportProcessor;
  let pdfLoader: PdfLoader;
  let pdfUtils: PdfUtils;
  let pdfAnnotator: PdfAnnotator;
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
      save: jasmine.createSpy('jsPDF.save'),
      output: jasmine.createSpy('jsPDF.output').and.returnValue('document-output'),
    } as any as jsPDF;

    annotationsService = MockService(AnnotationsService, {
      loadAnnotationsForDrawing() {
        return of(mockAnnotationGroups);
      },
    });

    canvas = {
      dispose: jasmine.createSpy('overlayImage.dispose') as any,
    } as fabric.Canvas;

    drawingsFacade = MockService(DrawingsFacade, { allDrawings$: of(mockAllDrawings) });
    spyOnAllFunctions(drawingsFacade);

    exportProcessor = MockService(ExportProcessor);
    spyOnAllFunctions(exportProcessor);
    (exportProcessor.createCanvasForExport as jasmine.Spy).and.returnValue(Promise.resolve(canvas));
    (exportProcessor.createCanvasForOverlayExport as jasmine.Spy).and.returnValue(canvas);
    (exportProcessor.exportCanvasToPdf as jasmine.Spy).and.returnValue(jsPdfDoc);

    pdfLoader = MockService(PdfLoader);

    pdfUtils = MockService(PdfUtils);

    pdfAnnotator = MockService(PdfAnnotator);

    downloadUtils = MockService(DownloadUtils);
    spyOnAllFunctions(downloadUtils);

    spyOnAllFunctions(libs);
    mockZipObj = {
      generateAsync: jasmine.createSpy('JSZip.generateAsync').and.returnValue(Promise.resolve(<any>{})),
      file: jasmine.createSpy('JSZip.file'),
    } as any as JSZip;
    (libs.JSZip as any as jasmine.Spy).and.callFake(function () {
      return mockZipObj;
    });

    TestBed.configureTestingModule({
      providers: [
        ExportService,
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DownloadUtils, useValue: downloadUtils },
        { provide: ExportProcessor, useValue: exportProcessor },
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: PdfUtils, useValue: pdfUtils },
        { provide: PdfAnnotator, useValue: pdfAnnotator },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  describe('exportDrawings', () => {
    describe('multiple drawings', () => {
      it('should export canvas to jpeg and save the zip when the drawings are not of type pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1, drawing2] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

        const callsX = (exportProcessor.exportCanvasToPdf as jasmine.Spy).calls.all();
        const callsY = (canvas.dispose as jasmine.Spy).calls.all();
        for (let i = 0; i < callsX.length; i++) {
          expect((callsX[i] as any).invocationOrder).toBeLessThan((callsY[i] as any).invocationOrder);
        }
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups);
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
      });

      it('should export canvas to pdf and save the zip when the drawings are of type pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pdfPath: 'drawing-2.pdf' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1, drawing2] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
        const dimensions = { width: 100, height: 100 };
        spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jasmine.Spy).and.returnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        spyOn(pdfAnnotator, 'annotatePdf').and.returnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions);
        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing2, mockAnnotationGroups, dimensions);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing2.pdfPath, annotationsImage);
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-1-name.pdf', blob);
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-2-name.pdf', blob);
        expect(libs.saveAs).toHaveBeenCalled();
      });

      it('should throw "missing blob output" error when the document cannot return a blob', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1, drawing2] as Drawing[]);
        (jsPdfDoc.output as jasmine.Spy).and.returnValue(undefined);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

        const callsX = (exportProcessor.exportCanvasToPdf as jasmine.Spy).calls.all();
        const callsY = (canvas.dispose as jasmine.Spy).calls.all();
        for (let i = 0; i < callsX.length; i++) {
          expect((callsX[i] as any).invocationOrder).toBeLessThan((callsY[i] as any).invocationOrder);
        }
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups);
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(jsPdfDoc.save).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
      });

      it('should export canvas to pdf when drawing is of type pdf and export canvas to jpeg when drawing is not of type pdf and save the zip', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1, drawing2] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
        const dimensions = { width: 100, height: 100 };
        spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jasmine.Spy).and.returnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        spyOn(pdfAnnotator, 'annotatePdf').and.returnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

        // expects pdf
        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-1-name.pdf', blob);

        // expects png
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-2-name.pdf', 'document-output');

        // expects zip
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(libs.saveAs).toHaveBeenCalled();
      });

      it('should export canvas to pdf when drawing is of type pdf and export canvas to jpeg when drawing is not of type pdf and not save the zip when zip fails', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        const drawing2 = { id: 'drawing-2', name: 'drawing-2-name', pngPath: 'drawing-2.png' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1, drawing2] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
        const dimensions = { width: 100, height: 100 };
        spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jasmine.Spy).and.returnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        spyOn(pdfAnnotator, 'annotatePdf').and.returnValue(Promise.resolve(blob));
        (libs.JSZip().file as any as jasmine.Spy).and.callFake(() => {
          throw Error('💣');
        });
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

        // expects pdf
        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-1-name.pdf', blob);
        expect(downloadUtils.downloadBlob).toHaveBeenCalledWith(blob, 'drawing-1-name.pdf');

        // expects png
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing2, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(jsPdfDoc.output).toHaveBeenCalled();
        expect(mockZipObj.file).toHaveBeenCalledWith('drawing-2-name.pdf', 'document-output');
        expect(jsPdfDoc.save).toHaveBeenCalledWith('drawing-2-name.pdf');

        // expects zip
        expect(mockZipObj.file).toHaveBeenCalledTimes(2);
        expect(libs.saveAs).toHaveBeenCalled();
      });
    });

    describe('single drawing', () => {
      it('should export canvas to pdf and save the pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
        const dimensions = { width: 100, height: 100 };
        spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.resolve(dimensions));
        const annotationsImage = { width: 6300, height: 4500 } as HTMLImageElement;
        (exportProcessor.getAnnotationsImage as jasmine.Spy).and.returnValue(Promise.resolve(annotationsImage));
        const blob = { size: 1, type: 'application/pdf' } as Blob;
        spyOn(pdfAnnotator, 'annotatePdf').and.returnValue(Promise.resolve(blob));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.getAnnotationsImage).toHaveBeenCalledWith(drawing1, mockAnnotationGroups, dimensions);
        expect(pdfAnnotator.annotatePdf).toHaveBeenCalledWith(drawing1.pdfPath, annotationsImage);
        expect(downloadUtils.downloadBlob).toHaveBeenCalledWith(blob, 'drawing-1-name.pdf');
      });

      it('should export canvas to jpeg and save the pdf', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pngPath: 'drawing-1.png' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(jsPdfDoc.save).toHaveBeenCalled();
      });

      it('should export canvas to png and save the pdf when pdf export fails', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
        spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.reject(Error('💣')));
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(jsPdfDoc.save).toHaveBeenCalled();
      });

      it('should export canvas to jpeg and save the pdf when drawing rotated', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf', rotation: 15 } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(drawing1, mockAnnotationGroups);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledWith(canvas);
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(jsPdfDoc.save).toHaveBeenCalled();
      });

      it('should export canvas to jpeg and save the pdf when drawing resulted from drawing compare', async () => {
        const drawing1 = {
          id: 'drawing-1',
          name: 'drawing-1-name',
          pdfPath: 'drawing-1.pdf',
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(jsPdfDoc.save).toHaveBeenCalled();
      });

      it('should export canvas to jpeg and save the pdf when browser is too old ', async () => {
        const drawing1 = { id: 'drawing-1', name: 'drawing-1-name', pdfPath: 'drawing-1.pdf' } as Drawing;
        drawingsFacade.allDrawings$ = of([drawing1] as Drawing[]);
        spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(false);
        const service = TestBed.inject(ExportService);

        await service.exportDrawings(['drawing-1'], 'test-estimate');

        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(jsPdfDoc.save).toHaveBeenCalled();
      });
    });
  });

  describe('exportActiveDrawing', () => {
    it('should export canvas and desired annotations to jpeg and save the pdf', async () => {
      const service = TestBed.inject(ExportService);

      await service.exportDrawingWithAnnotations('drawing-1', [{ id: 'annotation-group-id' } as AnnotationGroup]);

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
      expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(
        { id: 'drawing-1', name: 'drawing-1' } as Drawing,
        [{ id: 'annotation-group-id' } as AnnotationGroup]
      );
    });

    it('should export canvas to pdf and save the pdf', async () => {
      drawingsFacade.allDrawings$ = of([
        { id: 'drawing-1', name: 'drawing-name', pdfPath: 'drawing-1.pdf' } as Drawing,
      ] as Drawing[]);
      spyOn(pdfLoader, 'canLoadPdfFileOnCanvas').and.returnValue(true);
      spyOn(pdfUtils, 'getDimensions').and.returnValue(Promise.resolve({ width: 100, height: 100 }));
      (exportProcessor.getAnnotationsImage as jasmine.Spy).and.returnValue(
        Promise.resolve({ width: 6300, height: 4500 } as HTMLImageElement)
      );
      const blob = { size: 1, type: 'application/pdf' } as Blob;
      spyOn(pdfAnnotator, 'annotatePdf').and.returnValue(Promise.resolve(blob));
      spyOn(URL, 'createObjectURL').and.returnValue('url-to-blob');
      const service = TestBed.inject(ExportService);

      await service.exportDrawingWithAnnotations('drawing-1', [{ id: 'annotation-group-id' } as AnnotationGroup]);

      expect(downloadUtils.downloadBlob).toHaveBeenCalledWith(blob, 'drawing-name.pdf');
    });
  });

  describe('exportOverlay', () => {
    it('should return result of processOverlay', async () => {
      const service = TestBed.inject(ExportService);
      const overlayMock = {
        name: 'test',
      } as DrawingOverlay;

      await service.exportOverlay(overlayMock);

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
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
