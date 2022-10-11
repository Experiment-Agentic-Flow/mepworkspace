import { TestBed } from '@angular/core/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasManager, Connection } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { fabric } from 'fabric';
import jsPDF from 'jspdf';
import { MockService } from 'ng-mocks';
import { ExportProcessor, libs } from './export.processor';
import { LegendProcessor } from './legend.processor';

describe('ExportProcessor', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let legendProcessor: LegendProcessor;

  let exportProcessor: ExportProcessor;

  const mockPdf = {
    output: jasmine.createSpy('jsPDF.output'),
    save: jasmine.createSpy('jsPDF.save'),
    addImage: jasmine.createSpy('jsPDF.addImage'),
  } as any as jsPDF;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    spyOnAllFunctions(fabric);
    spyOnAllFunctions(fabric.util);

    spyOnAllFunctions(libs);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationObjectLoader, useFactory: () => annotationObjectLoader },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: Connection, useFactory: () => connection },
        { provide: LegendProcessor, useFactory: () => legendProcessor },
      ],
    });

    exportProcessor = TestBed.inject(ExportProcessor);
  });

  describe('createCanvasForExport', () => {
    it('should return a canvas with given annotations and svg background drawing', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcCoords: jasmine.createSpy('backgroundImage.calcCoords').and.returnValue({
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
          br: { x: 600, y: 400 },
          bl: { x: -40, y: 400 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
      } as fabric.Image;
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jasmine
          .createSpy('canvas.setBackgroundImage')
          .and.callFake(function (imageUrl, callback, options) {
            if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
              this.backgroundImage = backgroundImage;
            }
            callback();
          }),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
        {
          top: -10,
          left: 30,
          decorations: [
            {
              top: 20,
              left: -40,
            },
          ],
        },
      ];
      (annotationObjectLoader.load as jasmine.Spy).and.returnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
        } as Drawing,
        annotationGroups
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);
      expect(backgroundImage.left).toEqual(40);
      expect(backgroundImage.top).toEqual(80);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(165);
      expect(loadedObjects[0].left).toBe(170);
      expect(loadedObjects[1].top).toBe(155);
      expect(loadedObjects[1].left).toBe(200);
      expect(loadedObjects[1].decorations[0].top).toBe(185);
      expect(loadedObjects[1].decorations[0].left).toBe(130);
    });

    it('should return a canvas with given annotations and png background drawing with rotation', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcCoords: jasmine.createSpy('backgroundImage.calcCoords').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
      } as fabric.Image;
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jasmine
          .createSpy('canvas.setBackgroundImage')
          .and.callFake(function (imageUrl, callback, options) {
            if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
              this.backgroundImage = backgroundImage;
            }
            callback();
          }),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const fabricImage = { name: 'test-fabric-image' } as fabric.Image;
      (fabric.Image as any as jasmine.Spy).and.callFake(function (el, options) {
        return fabricImage;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
        {
          top: -10,
          left: 30,
          decorations: [
            {
              top: 20,
              left: -40,
            },
          ],
        },
      ];
      (annotationObjectLoader.load as jasmine.Spy).and.returnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          pngPath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
          rotation: 270,
        } as Drawing,
        annotationGroups
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(backgroundImage.setOptions).toHaveBeenCalledWith({ originX: 'left', originY: 'top', angle: 270 });
      expect((fabric.util as any).applyTransformToObject).not.toHaveBeenCalled();

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(165);
      expect(loadedObjects[0].left).toBe(170);
      expect(loadedObjects[1].top).toBe(155);
      expect(loadedObjects[1].left).toBe(200);
      expect(loadedObjects[1].decorations[0].top).toBe(185);
      expect(loadedObjects[1].decorations[0].left).toBe(130);
    });

    it('should return a canvas with given annotations and png background drawing with a transformation matrix', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcCoords: jasmine.createSpy('backgroundImage.calcCoords').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
      } as fabric.Image;
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jasmine
          .createSpy('canvas.setBackgroundImage')
          .and.callFake(function (imageUrl, callback, options) {
            if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
              this.backgroundImage = backgroundImage;
            }
            callback();
          }),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const fabricImage = { name: 'test-fabric-image' } as fabric.Image;
      (fabric.Image as any as jasmine.Spy).and.callFake(function (el, options) {
        return fabricImage;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
        {
          top: -10,
          left: 30,
          decorations: [
            {
              top: 20,
              left: -40,
            },
          ],
        },
      ];
      (annotationObjectLoader.load as jasmine.Spy).and.returnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          pngPath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        } as Drawing,
        annotationGroups
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(backgroundImage.setOptions).toHaveBeenCalledWith({ originX: 'left', originY: 'top' });
      expect((fabric.util as any).applyTransformToObject).toHaveBeenCalledWith(backgroundImage, [1, 2, 3, 4, 5, 6]);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(165);
      expect(loadedObjects[0].left).toBe(170);
      expect(loadedObjects[1].top).toBe(155);
      expect(loadedObjects[1].left).toBe(200);
      expect(loadedObjects[1].decorations[0].top).toBe(185);
      expect(loadedObjects[1].decorations[0].left).toBe(130);
    });

    it('should include legend if generated', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcCoords: jasmine.createSpy('backgroundImage.calcCoords').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jasmine
          .createSpy('canvas.setBackgroundImage')
          .and.callFake(function (imageUrl, callback, options) {
            if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
              this.backgroundImage = backgroundImage;
            }
            callback();
          }),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jasmine.Spy).and.returnValue(Promise.resolve(loadedObjects));

      const legendObj = {
        top: 100,
        left: -100,
      };
      (legendProcessor.generateActiveLegendOnCanvas as jasmine.Spy).and.returnValue(legendObj);

      // ACT
      const drawing = {
        imagePath: 'test-image-path',
      } as Drawing;
      const result = await exportProcessor.createCanvasForExport(drawing, []);

      // ASSERT
      expect(result).toBe(canvas);
      expect(loadedObjects[0].top).toBe(165);
      expect(loadedObjects[0].left).toBe(170);

      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(
        drawing,
        loadedObjects as Annotation[],
        canvas
      );
      expect(legendObj.top).toBe(265);
      expect(legendObj.left).toBe(70);
    });
  });

  describe('exportCanvasToSvgPdf', () => {
    it('should return the exported canvas as svg in a document', async () => {
      (libs.jsPDF as any as jasmine.Spy).and.callFake(function (orientation, px, format) {
        Object.assign(mockPdf, orientation, px, format);
        return mockPdf;
      });

      const canvas = {
        getHeight: jasmine.createSpy('canvas.getHeight'),
        getWidth: jasmine.createSpy('canvas.getWidth'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;

      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const result = await exportProcessor.exportCanvasToSvgPdf(canvas);

      expect(result).toBeTruthy();
    });
  });

  describe('exportCanvasToPngPdf', () => {
    it('should return the exported canvas as svg in a document', async () => {
      (libs.jsPDF as any as jasmine.Spy).and.callFake(function (orientation, px, format) {
        Object.assign(mockPdf, orientation, px, format);
        return mockPdf;
      });
      const canvas = {
        getHeight: jasmine.createSpy('canvas.getHeight'),
        getWidth: jasmine.createSpy('canvas.getWidth'),
        toDataURL: jasmine.createSpy('canvas.toDataURL'),
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const result = await exportProcessor.exportCanvasToPngPdf(canvas);

      expect(result).toBeTruthy();
    });
  });
});
