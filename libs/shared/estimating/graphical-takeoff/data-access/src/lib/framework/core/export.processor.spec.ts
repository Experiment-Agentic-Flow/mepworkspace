import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { fabric } from 'fabric';
import jsPDF from 'jspdf';
import { MockService } from 'ng-mocks';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { defaultData } from '@hcworkspace/shared/estimating/user-company-settings/model';
import ActiveCanvas from '../+state/active-canvas';
import { CanvasManager } from '../canvas-manager';
import { LegendProcessor } from '../legend/legend.processor';
import { AnnotationObjectLoader } from './annotation-object.loader';
import Connection from './connection';
import Decoration from './decoration';
import { ExportProcessor, libs } from './export.processor';

describe('ExportProcessor', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let imageService: ImageService;
  let legendProcessor: LegendProcessor;
  let mockPdf: jsPDF;
  let exportProcessor: ExportProcessor;
  let decoration: Decoration;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    imageService = MockService(ImageService);
    spyOnAllFunctions(imageService);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      userCompanySettings: signal(defaultData),
    });

    spyOnAllFunctions(fabric.util);

    spyOnAllFunctions(libs);

    jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
    jest.spyOn(ActiveCanvas, 'applyImageOptions').mockImplementation();
    jest.spyOn(ActiveCanvas, 'removeWhiteFromImage').mockImplementation();
    jest.spyOn(ActiveCanvas, 'setCanvasTextureSize').mockImplementation();

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationObjectLoader, useFactory: () => annotationObjectLoader },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: Connection, useFactory: () => connection },
        { provide: Decoration, useFactory: () => decoration },
        { provide: ImageService, useFactory: () => imageService },
        { provide: LegendProcessor, useFactory: () => legendProcessor },
        { provide: SharedUserCompanySettingsApi, useFactory: () => sharedUserCompanySettingsApi },
      ],
    });

    exportProcessor = TestBed.inject(ExportProcessor);

    mockPdf = {
      output: jest.fn(),
      save: jest.fn(),
      addImage: jest.fn(),
    } as any as jsPDF;
  });

  afterEach(() => {
    jest.spyOn(ActiveCanvas, 'applyColorToImage').mockRestore();
    jest.spyOn(ActiveCanvas, 'applyImageOptions').mockRestore();
    jest.spyOn(ActiveCanvas, 'removeWhiteFromImage').mockRestore();
    jest.spyOn(ActiveCanvas, 'setCanvasTextureSize').mockRestore();
  });

  describe('createCanvasForExport', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return a canvas with given annotations and svg background drawing', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
          br: { x: 600, y: 400 },
          bl: { x: -40, y: 400 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: jest.fn(),
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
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
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
        } as Drawing,
        annotationGroups,
        { includeVerticalLengths: true }
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);
      expect(canvas.backgroundColor).toEqual('white');
      expect(backgroundImage.left).toEqual(0);
      expect(backgroundImage.top).toEqual(0);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects, true);
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        loadedObjects,
        { id: 'test-drawing-scale-id' } as Scale,
        { showSegmentLengths: undefined, showVerticalLengths: 'always' }
      );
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
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: jest.fn(),
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const fabricImage = { name: 'test-fabric-image' } as fabric.Image;
      jest.spyOn(fabric, 'Image').mockImplementation(function (el, options) {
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
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          pngPath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
          rotation: 270,
        } as Drawing,
        annotationGroups,
        { includeVerticalLengths: true }
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(backgroundImage, undefined, 270, undefined);
      expect((fabric.util as any).applyTransformToObject).not.toHaveBeenCalled();

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects, true);
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        loadedObjects,
        { id: 'test-drawing-scale-id' } as Scale,
        { showSegmentLengths: undefined, showVerticalLengths: 'always' }
      );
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
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,

        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
        scaleX: 1,
        scaleY: 1,
      } as fabric.Image;
      const canvas = {
        add: jest.fn(),
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const fabricImage = { name: 'test-fabric-image' } as fabric.Image;
      jest.spyOn(fabric, 'Image').mockImplementation(function (el, options) {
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
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      // ACT
      const annotationGroups = [{ id: 'annotation-id-0' }, { id: 'annotation-id-1' }] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(
        {
          pngPath: 'test-image-path',
          scale: { id: 'test-drawing-scale-id' },
          transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        } as Drawing,
        annotationGroups,
        { includeVerticalLengths: true }
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        backgroundImage,
        { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        undefined,
        undefined
      );
      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects, true);
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        loadedObjects,
        { id: 'test-drawing-scale-id' } as Scale,
        { showSegmentLengths: undefined, showVerticalLengths: 'always' }
      );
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
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      const legendObj = {
        top: 100,
        left: -100,
      };
      (legendProcessor.generateActiveLegendOnCanvas as jest.Mock).mockReturnValue(legendObj);

      // ACT
      const drawing = {
        imagePath: 'test-image-path',
      } as Drawing;
      const annotationGroups = [] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(drawing, annotationGroups, {
        includeVerticalLengths: true,
      });

      // ASSERT
      expect(result).toBe(canvas);
      expect(loadedObjects[0].top).toBe(0);
      expect(loadedObjects[0].left).toBe(0);

      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(
        drawing,
        annotationGroups,
        canvas,
        false
      );
      expect(legendObj.top).toBe(100);
      expect(legendObj.left).toBe(-100);
    });

    it('should force generate legend when includeLegend option is true', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      const legendObj = {
        top: 100,
        left: -100,
      };
      (legendProcessor.generateActiveLegendOnCanvas as jest.Mock).mockReturnValue(legendObj);

      // ACT
      const drawing = {
        imagePath: 'test-image-path',
      } as Drawing;
      const annotationGroups = [] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(drawing, annotationGroups, {
        includeLegend: true,
      });

      // ASSERT
      expect(result).toBe(canvas);
      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(
        drawing,
        annotationGroups,
        canvas,
        true
      );
    });

    it('should not force generate legend when includeLegend option is false', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));
      (legendProcessor.generateActiveLegendOnCanvas as jest.Mock).mockReturnValue(null);

      // ACT
      const drawing = {
        imagePath: 'test-image-path',
      } as Drawing;
      const annotationGroups = [] as AnnotationGroup[];
      const result = await exportProcessor.createCanvasForExport(drawing, annotationGroups, {
        includeLegend: false,
      });

      // ASSERT
      expect(result).toBe(canvas);
      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(
        drawing,
        annotationGroups,
        canvas,
        false
      );
    });

    it('should set apply horizontal lengths option when specified', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      // ACT
      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        { includeHorizontalLengths: true }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showSegmentLengths: 'always' })
      );
      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        { includeHorizontalLengths: false }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showSegmentLengths: 'never' })
      );
      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        {
          // not specifying the option should retain the last value
        }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showSegmentLengths: undefined })
      );
    });

    it('should set apply vertical lengths option when specified', async () => {
      // ARRANGE
      const backgroundImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;
      const canvas = {
        add: () => {},
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (imageUrl, callback, options) {
          if (imageUrl === 'test-image-path' && options.crossOrigin === 'anonymous') {
            this.backgroundImage = backgroundImage;
          }
          callback();
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });

      const loadedObjects = [
        {
          top: 0,
          left: 0,
        },
      ];
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));

      // ACT
      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        { includeVerticalLengths: true }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showVerticalLengths: 'always' })
      );
      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        { includeVerticalLengths: false }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showVerticalLengths: 'whenSelected' })
      );

      await exportProcessor.createCanvasForExport(
        {
          imagePath: 'test-image-path',
        } as Drawing,
        [],
        {
          // not specifying the option should retain the last value
        }
      );
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        expect.anything(),
        undefined,
        expect.objectContaining({ showVerticalLengths: undefined })
      );
    });
  });

  describe('exportCanvasToPdf', () => {
    it('should return the exported canvas as JPEG in a document', async () => {
      const dataUrl = 'data:image/jpeg;base64,iVBORw0KGgoAA...';

      (libs.jsPDF as any as jest.Mock).mockImplementation(function (orientation, px, format) {
        Object.assign(mockPdf, orientation, px, format);
        return mockPdf;
      });

      const canvas = {
        getHeight: jest.fn(() => 100),
        getWidth: jest.fn(() => 200),
        toDataURL: jest.fn(() => dataUrl),
        width: 500,
        height: 400,
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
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
        calcACoords: jest.fn(() => ({
          bl: { x: -40, y: 400 },
          br: { x: 600, y: 400 },
          tl: { x: -40, y: -80 },
          tr: { x: 600, y: -80 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;

      overlayImage = {
        left: 0,
        top: 0,
        calcACoords: jest.fn(() => ({
          bl: { x: -60, y: 800 },
          br: { x: 400, y: 800 },
          tl: { x: -60, y: -40 },
          tr: { x: 400, y: -40 },
        })) as any,
        setOptions: jest.fn() as any,
        filters: [] as any,
        applyFilters: () => {},
      } as fabric.Image;

      canvas = {
        add: jest.fn(),
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        setBackgroundImage: jest.fn(function (image, callback, options) {
          this.backgroundImage = backgroundImage;
          callback(backgroundImage);
        }),
        setOverlayImage: jest.fn(function (image, callback, options) {
          this.overlayImage = overlayImage;

          callback(overlayImage);
        }),
        requestRenderAll: jest.fn(),
        toSVG: jest.fn(),
      } as any as fabric.Canvas;

      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
        Object.assign(canvas, options);
        return canvas;
      });
      Object.assign(fabric, {
        Image: {
          fromURL: jest.fn(),
        },
      });
    });

    it('should create a canvas with a background and overlay image', async () => {
      // ARRANGE

      fabric.Image.fromURL = jest.fn((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return image;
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

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(result).toBe(canvas);

      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(840);
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(overlayImage, mockOverlay.revisedDrawingMatrix, 0);
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(
        overlayImage,
        defaultData.overlaySettings.revisedDrawingColor
      );
      expect(ActiveCanvas.removeWhiteFromImage).toHaveBeenCalledWith(overlayImage);

      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(backgroundImage, mockOverlay.initialDrawingMatrix, 0);
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(
        backgroundImage,
        defaultData.overlaySettings.initialDrawingColor
      );
      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage, overlayImage]);
    });

    it('should use the default color if an initial color not set', async () => {
      // ARRANGE

      fabric.Image.fromURL = jest.fn((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return image;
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

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#A10000');
    });

    it('should set the transparency to 1 if transparency is not between and including 0 and 100', async () => {
      jest.spyOn(fabric.Image as any, 'fromURL').mockImplementation((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return image as fabric.Image;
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

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(overlayImage, mockOverlay.revisedDrawingMatrix, 0);
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(backgroundImage, mockOverlay.initialDrawingMatrix, 0);
    });

    it('should set the transparency to the default overlay opacity if transparency for overlay image is undefined', async () => {
      jest.spyOn(fabric.Image as any, 'fromURL').mockImplementation((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return image as fabric.Image;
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

      let expectedRevisedDrawingOpacity = 1;

      // ACT
      const result = await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyImageOptions).toHaveBeenCalledWith(
        overlayImage,
        mockOverlay.revisedDrawingMatrix,
        0,
        expectedRevisedDrawingOpacity,
        'multiply'
      );
    });

    it('should set the transparency to the default active drawing opacity if transparency for active drawing image is undefined', async () => {
      fabric.Image.fromURL = jest.fn((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') {
          image = backgroundImage;
        }

        if (imageUrl === 'revised-drawing-path') {
          image = overlayImage;
        }

        callback(image);
        return image;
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

    it('should use initialDrawingColor from userCompanySettings signal for background image color', async () => {
      // ARRANGE
      exportProcessor.userCompanySettings = signal({
        ...defaultData,
        overlaySettings: { initialDrawingColor: '#AAAAAA', revisedDrawingColor: '#BBBBBB' },
      });

      fabric.Image.fromURL = jest.fn((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') image = backgroundImage;
        if (imageUrl === 'revised-drawing-path') image = overlayImage;
        callback(image);
        return image;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingTransparency: 50,
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingTransparency: 50,
      };

      // ACT
      await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#AAAAAA');
    });

    it('should use revisedDrawingColor from userCompanySettings signal for overlay image color', async () => {
      // ARRANGE
      exportProcessor.userCompanySettings = signal({
        ...defaultData,
        overlaySettings: { initialDrawingColor: '#AAAAAA', revisedDrawingColor: '#BBBBBB' },
      });

      fabric.Image.fromURL = jest.fn((imageUrl, callback: any) => {
        let image = null;
        if (imageUrl === 'initial-drawing-path') image = backgroundImage;
        if (imageUrl === 'revised-drawing-path') image = overlayImage;
        callback(image);
        return image;
      });

      const mockOverlay = <DrawingOverlay>{
        id: 'overlay-id',
        name: 'overlay-name',
        initialDrawingPath: 'initial-drawing-path',
        initialDrawingTransparency: 50,
        revisedDrawingPath: 'revised-drawing-path',
        revisedDrawingTransparency: 50,
      };

      // ACT
      await exportProcessor.createCanvasForOverlayExport(mockOverlay);

      // ASSERT
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(overlayImage, '#BBBBBB');
    });
  });

  describe('getAnnotationsImage', () => {
    it('should return the annotations image', async () => {
      const drawing = { id: 'drawing-id', scale: { id: 'drawing-scale' } } as Drawing;
      const annotationGroups = [{ id: 'annotation-id-1' }, { id: 'annotation-id-2' }] as AnnotationGroup[];
      const dimensions = { width: 100, height: 200 };
      const dataUrl = 'data:image/png;base64,iVBORw0KGgoAA...';
      const canvas = {
        add: jest.fn(),
        setWidth: jest.fn(function (width) {
          this.width = width;
        }),
        setHeight: jest.fn(function (height) {
          this.height = height;
        }),
        getHeight: jest.fn(() => 100),
        getWidth: jest.fn(() => 200),
        toDataURL: jest.fn(() => dataUrl),
        dispose: jest.fn(),
      } as any as fabric.Canvas;
      jest.spyOn(fabric, 'Canvas').mockImplementation(function (el, options) {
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
      (annotationObjectLoader.load as jest.Mock).mockReturnValue(Promise.resolve(loadedObjects));
      (imageService.loadImage as jest.Mock).mockReturnValue(Promise.resolve({ src: 'html-image' } as HTMLImageElement));

      const annotationsImage = await exportProcessor.getAnnotationsImage(drawing, annotationGroups, dimensions, {
        includeVerticalLengths: true,
      });

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas, clearCanvas: false });
      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(loadedObjects, true);
      expect(decoration.bindObjectDecorationsForExport).toHaveBeenCalledWith(
        loadedObjects,
        { id: 'drawing-scale' } as Scale,
        { showSegmentLengths: undefined, showVerticalLengths: 'always' }
      );
      expect(imageService.loadImage).toHaveBeenCalledWith(dataUrl);
      expect(annotationsImage.src).toEqual('html-image');
    });
  });
});
