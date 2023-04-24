import { TestBed } from '@angular/core/testing';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import JSZip from 'jszip';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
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

  let drawingsFacade: DrawingsFacade;
  let exportProcessor: ExportProcessor;
  let stateService: StateService;

  beforeEach(() => {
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

    stateService = MockService(StateService, {
      loadAnnotationsForDrawing() {
        return of([mockAnnotationGroups]);
      },
    });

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
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: ExportProcessor, useValue: exportProcessor },
        { provide: StateService, useValue: stateService },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  describe('exportDrawings', () => {
    it('multiple drawings - should export canvas to jpeg and save the zip', (done) => {
      const service = TestBed.inject(ExportService);

      service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.output).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
        done();
      });
    });

    it('single drawing - should export canvas to jpeg and save the pdf', (done) => {
      const service = TestBed.inject(ExportService);

      service.exportDrawings(['drawing-1'], 'test-estimate').subscribe((_) => {
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(mockPDFDoc.save).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('exportActiveDrawing', () => {
    it('should export canvas and desired annotations to jpeg and save the pdf', (done) => {
      const service = TestBed.inject(ExportService);

      service
        .exportDrawingWithAnnotations('drawing-1', [{ id: 'annotation-group-id' } as AnnotationGroup])
        .subscribe((_) => {
          expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
          expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith(
            { id: 'drawing-1', name: 'drawing-1' } as Drawing,
            [{ id: 'annotation-group-id' } as AnnotationGroup]
          );
          done();
        });
    });
  });

  describe('exportOverlay', () => {
    it('should return result of processOverlay', (done) => {
      const service = TestBed.inject(ExportService);
      const overlayMock = {
        name: 'test',
      } as DrawingOverlay;

      service.exportOverlay(overlayMock).subscribe((_) => {
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledBefore(canvas.dispose);
        expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlayMock);
        done();
      });
    });
  });

  describe('exportMultipleOverlays', () => {
    it('should return result of processMultipleOverlays', (done) => {
      const service = TestBed.inject(ExportService);
      const overlaysMock = [
        {
          name: 'test1',
        },
        {
          name: 'test2',
        }
      ] as DrawingOverlay[];

      service.exportMultipleOverlays(overlaysMock).subscribe((_) => {
        expect(exportProcessor.exportCanvasToPdf).toHaveBeenCalledTimes(2);
        expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlaysMock[0]);
        expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlaysMock[1]);
        done();
      });
    });
  });
});
