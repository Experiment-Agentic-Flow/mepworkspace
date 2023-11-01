import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import {
  ActiveCanvas,
  AnnotationObjectLoader,
  CanvasManager,
  Connection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { fabric } from 'fabric';
import jsPDF from 'jspdf';
import { MockService } from 'ng-mocks';
import { ExportProcessor, libs } from './export.processor';
import { LegendProcessor } from './legend.processor';
import { ImageService } from '@hcworkspace/shared/utilities/image';

describe('ExportProcessor', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let imageService: ImageService;
  let legendProcessor: LegendProcessor;
  let mockPdf: jsPDF;
  let exportProcessor: ExportProcessor;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);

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
        { provide: ImageService, useFactory: () => imageService },
        { provide: LegendProcessor, useFactory: () => legendProcessor },
      ],
    });

    exportProcessor = TestBed.inject(ExportProcessor);

    mockPdf = {
      output: jasmine.createSpy('jsPDF.output'),
      save: jasmine.createSpy('jsPDF.save'),
      addImage: jasmine.createSpy('jsPDF.addImage'),
    } as any as jsPDF;
  });

  describe('createCanvasForExport', () => {
    it('should return a canvas with given annotations and svg background drawing', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords ').and.returnValue({
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
          br: { x: 600, y: 400 },
          bl: { x: -40, y: 400 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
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

      spyOn(ActiveCanvas, 'applyImageOptions');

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
      expect(canvas.backgroundColor).toEqual('white');
      expect(backgroundImage.left).toEqual(0);
      expect(backgroundImage.top).toEqual(0);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(0);
      expect(loadedObjects[0].left).toBe(0);
      expect(loadedObjects[1].top).toBe(-10);
      expect(loadedObjects[1].left).toBe(30);
      expect(loadedObjects[1].decorations[0].top).toBe(20);
      expect(loadedObjects[1].decorations[0].left).toBe(-40);
    });

    it('should return a canvas with given annotations and png background drawing with rotation', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords ').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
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

      spyOn(ActiveCanvas, 'applyImageOptions');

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

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledOnceWith(backgroundImage, undefined, 270, undefined);
      expect((fabric.util as any).applyTransformToObject).not.toHaveBeenCalled();

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(0);
      expect(loadedObjects[0].left).toBe(0);
      expect(loadedObjects[1].top).toBe(-10);
      expect(loadedObjects[1].left).toBe(30);
      expect(loadedObjects[1].decorations[0].top).toBe(20);
      expect(loadedObjects[1].decorations[0].left).toBe(-40);
    });

    it('should return a canvas with given annotations and png background drawing with a transformation matrix', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords ').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,

        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
        scaleX: 1,
        scaleY: 1,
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
      spyOn(ActiveCanvas, 'applyImageOptions');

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

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledOnceWith(
        backgroundImage,
        { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        undefined,
        undefined
      );
      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith({ id: 'test-drawing-scale-id' });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(loadedObjects[0].top).toBe(0);
      expect(loadedObjects[0].left).toBe(0);
      expect(loadedObjects[1].top).toBe(-10);
      expect(loadedObjects[1].left).toBe(30);
      expect(loadedObjects[1].decorations[0].top).toBe(20);
      expect(loadedObjects[1].decorations[0].left).toBe(-40);
    });

    it('should include legend if generated', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords ').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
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
      expect(loadedObjects[0].top).toBe(0);
      expect(loadedObjects[0].left).toBe(0);

      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(
        drawing,
        loadedObjects as UngroupedAnnotation[],
        canvas
      );
      expect(legendObj.top).toBe(100);
      expect(legendObj.left).toBe(-100);
    });
  });

  describe('exportCanvasToPdf', () => {
    it('should return the exported canvas as JPEG in a document', async () => {
      const dataUrl = 'data:image/jpeg;base64,iVBORw0KGgoAA...';

      (libs.jsPDF as any as jasmine.Spy).and.callFake(function (orientation, px, format) {
        Object.assign(mockPdf, orientation, px, format);
        return mockPdf;
      });

      const canvas = {
        getHeight: jasmine.createSpy('canvas.getHeight').and.returnValue(100),
        getWidth: jasmine.createSpy('canvas.getWidth').and.returnValue(200),
        toDataURL: jasmine.createSpy('canvas.toDataURL').and.returnValue(dataUrl),
        width: 500,
        height: 400,
      } as any as fabric.Canvas;
      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const result = await exportProcessor.exportCanvasToPdf(canvas);

      expect(result).toBe(mockPdf);
      expect(mockPdf.addImage as any).toHaveBeenCalledWith(dataUrl, 'JPEG', 0, 0, 132.29, 105.83);
    });
  });

  describe('createCanvasForOverlayExport', () => {
    let backgroundImage;
    let overlayImage;
    let canvas;
    beforeEach(() => {
      backgroundImage = {
        left: 100,
        top: 0,
        calcACoords: jasmine.createSpy('backgroundImage.calcACoords ').and.returnValue({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        }) as any,
        setOptions: jasmine.createSpy('backgroundImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;

      overlayImage = {
        left: 0,
        top: 0,
        calcACoords: jasmine.createSpy('overlayImage.calcACoords ').and.returnValue({
          bl: { x: -60, y: 800 },
          br: { x: 400, y: 800 },
          tl: { x: -60, y: -40 },
          tr: { x: 400, y: -40 },
        }) as any,
        setOptions: jasmine.createSpy('overlayImage.setOptions') as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;

      canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jasmine
          .createSpy('canvas.setBackgroundImage')
          .and.callFake(function (image, callback, options) {
            this.backgroundImage = backgroundImage;
            callback(backgroundImage);
          }),
        setOverlayImage: jasmine.createSpy('canvas.setOverlayImage').and.callFake(function (image, callback, options) {
          this.overlayImage = overlayImage;

          callback(overlayImage);
        }),
        requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
        toSVG: jasmine.createSpy('canvas.toSVG'),
      } as any as fabric.Canvas;

      (fabric.Canvas as any as jasmine.Spy).and.callFake(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });
    });
    it('should create a canvas with a background and overlay image', async () => {
      // ARRANGE
      spyOn(ActiveCanvas, 'setCanvasTextureSize').and.returnValue();

      spyOn(fabric.Image as any, 'fromURL').and.callFake((imageUrl, callback, options) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        estimateId: 'estimate-id',
        initialDrawingId: 'initial-id',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingColor: 'red',
        initialDrawingTransparency: 50,
        revisedDrawingId: 'revised-id',
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingColor: 'blue',
        revisedDrawingTransparency: 50,
      };

      let expectedOpacity = 0.5;

      spyOn(ActiveCanvas, 'applyImageOptions');
      spyOn(ActiveCanvas, 'applyColorToImage');
      spyOn(ActiveCanvas, 'removeWhiteFromImage');

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(840);
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        overlayImage,
        mockOverlay.revisedDrawingMatrix,
        0,
        expectedOpacity
      );
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(overlayImage, mockOverlay.revisedDrawingColor);
      expect(ActiveCanvas.removeWhiteFromImage).toHaveBeenCalledWith(overlayImage);

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        backgroundImage,
        mockOverlay.initialDrawingMatrix,
        0,
        expectedOpacity
      );
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, mockOverlay.initialDrawingColor);
      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage, overlayImage]);
    });

    it('should use the default color if an initial colour not set', async () => {
      // ARRANGE
      spyOn(ActiveCanvas, 'setCanvasTextureSize').and.returnValue();

      spyOn(fabric.Image as any, 'fromURL').and.callFake((imageUrl, callback, options) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        estimateId: 'estimate-id',
        initialDrawingId: 'initial-id',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingColor: null,
        initialDrawingTransparency: 50,
        revisedDrawingId: 'revised-id',
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingColor: 'blue',
        revisedDrawingTransparency: 50,
      };

      spyOn(ActiveCanvas, 'applyColorToImage');

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#A10000');
    });

    it('should set the transparency to 1 if transparency is not between and including 0 and 100', async () => {
      spyOn(ActiveCanvas, 'setCanvasTextureSize').and.returnValue();

      spyOn(fabric.Image as any, 'fromURL').and.callFake((imageUrl, callback, options) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        estimateId: 'estimate-id',
        initialDrawingId: 'initial-id',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingColor: 'red',
        initialDrawingTransparency: null,
        revisedDrawingId: 'revised-id',
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingColor: 'blue',
        revisedDrawingTransparency: 50,
      };

      let expectedInitialDrawingOpacity = 1;
      let expectedRevisedDrawingOpacity = 0.5;

      spyOn(ActiveCanvas, 'applyImageOptions');

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        overlayImage,
        mockOverlay.revisedDrawingMatrix,
        0,
        expectedRevisedDrawingOpacity
      );
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        backgroundImage,
        mockOverlay.initialDrawingMatrix,
        0,
        expectedInitialDrawingOpacity
      );
    });

    it('should set the transparency to the default overlay opacity if transparency for overlay image is undefined', async () => {
      spyOn(ActiveCanvas, 'setCanvasTextureSize').and.returnValue();

      spyOn(fabric.Image as any, 'fromURL').and.callFake((imageUrl, callback, options) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        estimateId: 'estimate-id',
        initialDrawingId: 'initial-id',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingColor: 'red',
        initialDrawingTransparency: null,
        revisedDrawingId: 'revised-id',
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingColor: 'blue',
        revisedDrawingTransparency: undefined,
      };

      let expectedRevisedDrawingOpacity = 0.65;

      spyOn(ActiveCanvas, 'applyImageOptions');

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        overlayImage,
        mockOverlay.revisedDrawingMatrix,
        0,
        expectedRevisedDrawingOpacity
      );
    });

    it('should set the transparency to the default active drawing opacity if transparency for active drawing image is undefined', async () => {
      spyOn(ActiveCanvas, 'setCanvasTextureSize').and.returnValue();

      spyOn(fabric.Image as any, 'fromURL').and.callFake((imageUrl, callback, options) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        estimateId: 'estimate-id',
        initialDrawingId: 'initial-id',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingColor: 'red',
        initialDrawingTransparency: undefined,
        revisedDrawingId: 'revised-id',
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingColor: 'blue',
        revisedDrawingTransparency: 50,
      };

      let expectedInitialDrawingOpacity = 1;

      spyOn(ActiveCanvas, 'applyImageOptions');

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        backgroundImage,
        mockOverlay.initialDrawingMatrix,
        0,
        expectedInitialDrawingOpacity
      );
    });
  });

  describe('getAnnotationsImage', () => {
    it('should return the annotations image', async () => {
      const drawing = { id: 'drawing-id', scale: { id: 'drawing-scale' } } as Drawing;
      const annotationGroups = [{ id: 'annotation-id-1' }, { id: 'annotation-id-2' }] as AnnotationGroup[];
      const dimensions = { width: 100, height: 200 };
      const dataUrl = 'data:image/png;base64,iVBORw0KGgoAA...';
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth').and.callFake(function (width) {
          this.width = width;
        }),
        setHeight: jasmine.createSpy('canvas.setHeight').and.callFake(function (height) {
          this.height = height;
        }),
        getHeight: jasmine.createSpy('canvas.getHeight').and.returnValue(100),
        getWidth: jasmine.createSpy('canvas.getWidth').and.returnValue(200),
        toDataURL: jasmine.createSpy('canvas.toDataURL').and.returnValue(dataUrl),
        dispose: jasmine.createSpy('canvas.dispose'),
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
      (imageService.loadImage as jasmine.Spy).and.returnValue(
        Promise.resolve({ src: 'html-image' } as HTMLImageElement)
      );

      const annotationsImage = await exportProcessor.getAnnotationsImage(drawing, annotationGroups, dimensions);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith(drawing.scale);
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledWith(loadedObjects);
      expect(imageService.loadImage).toHaveBeenCalledWith(dataUrl);
      expect(annotationsImage.src).toEqual('html-image');
    });
  });
});
