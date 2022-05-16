import { TestBed } from '@angular/core/testing';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import { CanvasManager, Connection } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ImageUtil } from '@hcworkspace/shared/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { ExportProcessor, libs } from './export.processor';

describe('ExportProcessor', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let imageUtil: ImageUtil;

  let exportProcessor: ExportProcessor;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    imageUtil = MockService(ImageUtil);
    spyOnAllFunctions(imageUtil);

    spyOn(fabric, 'Canvas');

    spyOnAllFunctions(libs);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationObjectLoader, useFactory: () => annotationObjectLoader },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: Connection, useFactory: () => connection },
        { provide: ImageUtil, useFactory: () => imageUtil },
      ],
    });

    exportProcessor = TestBed.inject(ExportProcessor);
  });

  describe('getDocumentForExport', () => {
    it('happy', async () => {
      const canvas = {
        setWidth: jasmine.createSpy('canvas.setWidth'),
        setHeight: jasmine.createSpy('canvas.setWidth'),
        setBackgroundImage: jasmine.createSpy('canvas.setBackgroundImage'),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      };
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas as any as fabric.Canvas;
      });
      (imageUtil.loadImage as jasmine.Spy).and.returnValue({});
      (annotationObjectLoader.load as jasmine.Spy).and.returnValue(Promise.resolve([]));

      await exportProcessor.getDocumentForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        []
      );

      expect(imageUtil.loadImage).toHaveBeenCalledWith('test-image-path?_');
    });
  });
});
