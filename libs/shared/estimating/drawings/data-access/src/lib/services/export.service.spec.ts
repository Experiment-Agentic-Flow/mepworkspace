import { TestBed } from '@angular/core/testing';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import JSZip from 'jszip';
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
  ];
  const mockAnnotationGroups = [
    <AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '111', type: 'circle' }] },
    <AnnotationGroup>{ id: '2', annotations: [<Annotation>{ id: '222', type: 'line' }] },
    <AnnotationGroup>{ id: '3', annotations: [<Annotation>{ id: '333', type: 'circle' }] },
  ];
  const drawingsFacadeStub = {
    allDrawings$: of(mockAllDrawings),
  };
  const stateServiceStub = {
    loadAnnotationsForDrawing(drawingId: string) {
      return of([mockAnnotationGroups]);
    },
  };
  const mockPDFDoc = <any>{
    save: jasmine.createSpy(),
    output: jasmine.createSpy(),
  };
  const mockZipObj = {
    generateAsync: jasmine.createSpy('JSZip.generateAsync').and.returnValue(Promise.resolve(<any>{})),
    file: jasmine.createSpy('JSZip.file'),
  } as any as JSZip;

  const exportProcessorStub = {
    createCanvasForExport() {},
    exportCanvasToPdf() {},
    createCanvasForOverlayExport() {},
  };

  beforeEach(() => {
    spyOnAllFunctions(libs);
    (libs.JSZip as any as jasmine.Spy).and.callFake(function () {
      return mockZipObj;
    });
    TestBed.configureTestingModule({
      providers: [
        ExportService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ExportProcessor, useFactory: () => exportProcessorStub },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  describe('exportDrawings', () => {
    it('multiple drawings - should export canvas to jpeg and save the zip', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToPdf').and.returnValue(mockPDFDoc);
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.output).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
        done();
      });
    });

    it('single drawing - should export canvas to jpeg and save the pdf', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToPdf').and.returnValue(mockPDFDoc);
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.save).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('exportActiveDrawing', () => {
    it('should export canvas and desired annotations to jpeg and save the pdf', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToPdf').and.returnValue(mockPDFDoc);
      spyOn(exportProcessor, 'createCanvasForExport');
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawingWithAnnotations('drawing-1', [{id: 'annotation-group-id'} as AnnotationGroup]).subscribe((_) => {
        expect(exportProcessor.createCanvasForExport).toHaveBeenCalledWith({id: 'drawing-1', name: 'drawing-1'} as Drawing, [{id: 'annotation-group-id'} as AnnotationGroup]);
        done();
      });
    });
  });

  describe('exportOverlay', () => {
    it('should return result of processOverlay', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'createCanvasForOverlayExport');
      spyOn(exportProcessor, 'exportCanvasToPdf').and.returnValue(mockPDFDoc);

      const service: ExportService = TestBed.inject(ExportService);
      const overlayMock = <any>{
        name: 'test'
      };
      service.exportOverlay(overlayMock).subscribe((_) => {
        expect(exportProcessor.createCanvasForOverlayExport).toHaveBeenCalledWith(overlayMock);
        done();
      });
    });
  });
});
