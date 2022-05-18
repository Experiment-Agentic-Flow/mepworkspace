import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import Connection from 'libs/shared/canvas-framework/util/src/lib/core/connection';
import { take } from 'rxjs/operators';
import { ExportService } from './export.service';
import { AnnotationObjectLoader } from 'libs/shared/annotations/util/src/lib/annotation-object.loader';
import * as SVG2PDF from 'svg2pdf.js';
describe('ExportService', () => {
  const connectionStub = {
    bindConnectedObjects() {},
  };
  const mockAllDrawings = [
    {
      id: 'drawing-1',
      name: 'drawing-1',
      imagePath: 'https://dev-drawings.mepdevelopment.com/mep-300000003796231-d0824a01a6304d7883beb6b9a78256bf.svg',
    },
  ];
  const canvasManagerStub = {
    bindObjectDecorations() {},
  };

  const drawingsFacadeStub = {
    allDrawings$: of(mockAllDrawings),
  };
  const stateServiceStub = {
    loadAnnotationsForDrawing(drawingId: string) {
      return of([<AnnotationGroup>{ id: '1', annotations: [<Annotation>{ id: '123', type: 'circle' }] }]);
    },
  };
  let imageOnload = null;
  let connection;
  let canvasManager;
  let annotationObjectLoader;

  function trackImageOnload() {
    Object.defineProperty(Image.prototype, 'onload', {
      get: function () {
        return this._onload;
      },
      set: function (fn) {
        imageOnload = fn;
        this._onload = fn;
      },
    });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ExportService,
        { provide: CanvasManager, useFactory: () => canvasManagerStub },
        { provide: AnnotationObjectLoader },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: Connection, useFactory: () => connectionStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
    connection = TestBed.inject(Connection);
    canvasManager = TestBed.inject(CanvasManager);
    annotationObjectLoader = TestBed.inject(AnnotationObjectLoader);
  });

  it('should be created', () => {
    const service: ExportService = TestBed.inject(ExportService);
    expect(service).toBeTruthy();
  });

  // it('should return a promise that resolves when drawing is converted to SVG and downloaded', (done) => {
  //   const exportService = TestBed.inject(ExportService);
  //
  //   const drawingIds = ['drawing-1'];
  //   trackImageOnload();
  //
  //   spyOn(connection, 'bindConnectedObjects');
  //   spyOn(canvasManager, 'bindObjectDecorations').and.callFake((objs) =>{
  //     objs[0].decorations = [{top:10, left:10}];
  //     return objs;
  //   });
  //   spyOn(annotationObjectLoader, 'load').and.callThrough();
  //   spyOn(fabric.Canvas.prototype, 'add').and.callFake((data) => {
  //     return <any>{ };
  //   });
  //
  //   exportService
  //     .exportDrawings(drawingIds)
  //     .pipe(take(1))
  //     .subscribe((result) => {
  //       expect(connection.bindConnectedObjects).toHaveBeenCalled();
  //       expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
  //       expect(annotationObjectLoader.load).toHaveBeenCalled();
  //       expect(result).toBeTruthy();
  //       done();
  //     });
  //
  //   imageOnload();
  // });
});
