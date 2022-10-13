import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import JSZip from 'jszip';
import { StateService } from '../application-services/state.service';
import { of, throwError } from 'rxjs';
import { ExportService, libs } from './export.service';
import { hot } from 'jasmine-marbles';
import { TestScheduler } from 'rxjs/testing';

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
    exportCanvasToSvgPdf() {},
    exportCanvasToPngPdf() {},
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

  describe('exportDrawing', () => {
    it('multiple drawings - should export canvas to svg and save the zip', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToSvgPdf').and.returnValue(Promise.resolve(mockPDFDoc));
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.output).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
        done();
      });
    });

    it('multiple drawings - should export canvas to png when svg fails and save the zip', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToSvgPdf').and.returnValue(Promise.reject());
      spyOn(exportProcessor, 'exportCanvasToPngPdf').and.returnValue(mockPDFDoc);
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1', 'drawing-2'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.output).toHaveBeenCalled();
        expect(libs.saveAs).toHaveBeenCalled();
        done();
      });
    });

    it('single drawings - should export canvas to svg and save the pdf', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToSvgPdf').and.returnValue(Promise.resolve(mockPDFDoc));
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.save).toHaveBeenCalled();
        done();
      });
    });

    it('single drawings - should export canvas to png when svg fails and save the pdf', (done) => {
      const exportProcessor = TestBed.inject(ExportProcessor);
      spyOn(exportProcessor, 'exportCanvasToSvgPdf').and.returnValue(Promise.reject());
      spyOn(exportProcessor, 'exportCanvasToPngPdf').and.returnValue(mockPDFDoc);
      const service: ExportService = TestBed.inject(ExportService);
      service.exportDrawings(['drawing-1'], 'test-estimate').subscribe((_) => {
        expect(mockPDFDoc.save).toHaveBeenCalled();
        done();
      });
    });
  });
});
