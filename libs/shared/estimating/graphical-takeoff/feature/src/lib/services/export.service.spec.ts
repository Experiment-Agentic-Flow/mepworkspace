import { TestBed } from '@angular/core/testing';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import JSZip from 'jszip';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ExportService, libs } from './export.service';

describe('ExportService', () => {
  const mockAllDrawings = [
    {
      id: 'drawing-1',
      name: 'drawing-1',
    },
    {
      id: 'drawing-2',
      name: 'drawing-2',
    },
  ] as Drawing[];

  const mockAnnotationGroups = [
    { id: '1', annotations: [{ id: '111', type: 'circle' }] },
    { id: '2', annotations: [{ id: '222', type: 'line' }] },
    { id: '3', annotations: [{ id: '333', type: 'circle' }] },
  ] as AnnotationGroup[];

  const mockPDFDoc = <any>{
    save: jasmine.createSpy(),
    output: jasmine.createSpy(),
  };

  let canvas: fabric.Canvas;

  let annotationsService: AnnotationsService;
  let drawingsFacade: DrawingsFacade;
  let exportProcessor: ExportProcessor;

  beforeEach(() => {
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
    (exportProcessor.exportCanvasToPdf as jasmine.Spy).and.returnValue(mockPDFDoc);

    spyOnAllFunctions(libs);
    const mockZipObj = {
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
        { provide: ExportProcessor, useValue: exportProcessor },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  describe('exportDrawings', () => {
    it('multiple drawings - should export canvas to jpeg and save the zip', async () => {
      const service = TestBed.inject(ExportService);

      await service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate');

      expect(mockPDFDoc.output).toHaveBeenCalled();
      expect(libs.saveAs).toHaveBeenCalled();
    });

    it('single drawing - should export canvas to jpeg and save the pdf', async () => {
      const service = TestBed.inject(ExportService);

      await service.exportDrawings(['drawing-1'], 'test-estimate');

      expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
      expect(mockPDFDoc.save).toHaveBeenCalled();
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
