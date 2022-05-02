import { TestBed } from '@angular/core/testing';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import {Annotation, AnnotationGroup} from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { of } from 'rxjs';
import Connection from 'libs/shared/canvas-framework/util/src/lib/core/connection';
import {take} from 'rxjs/operators';
import {svg2pdf} from 'svg2pdf.js';
import { ExportService } from './export.service';

describe('ExportService', () => {
  const connectionStub = {};
  const mockAllDrawings = [
    {
      id: 'drawing-1',
      name: 'drawing-1',
      imagePath: 'drawing-1-image-path',
    },
  ];
  const canvasManagerStub = {};
  //const annotationObjectLoaderStub = {};
  const drawingsFacadeStub = {
    allDrawings$: of(mockAllDrawings),
  };
  const annotationServiceStub = {
    loadAnnotationsForDrawing(drawingId: string) {
      return of([<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] }]);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ExportService,
        { provide: CanvasManager, useFactory: () => canvasManagerStub },
        { provide: AnnotationObjectLoader },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: Connection, useFactory: () => connectionStub },
        { provide: AnnotationsService, useFactory: () => annotationServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  xit('exportDrawings should return a promise when drawing is downloaded', async (done) => {
    const exportService = TestBed.inject(ExportService);
    //const annotationService = TestBed.inject(AnnotationsService);
    //spyOn(annotationService, 'loadAnnotationsForDrawing').and.returnValue(of([]));
    jasmine.createSpy('svg2pdf').and.returnValue(Promise.resolve());
    const drawingIds = ['drawing-1'];
    exportService
      .exportDrawings(drawingIds).pipe(
          take(1))
        .subscribe( result => {
          done();
        });

  });
});
