import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import { CanvasManager, Connection } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ImageUtil } from '@hcworkspace/shared/legacy/util';
import { fabric } from 'fabric';
import jsPDF from 'jspdf';
import { MockService } from 'ng-mocks';
import { ExportProcessor, libs } from './export.processor';
import { LegendProcessor } from './legend.processor';

describe('ExportProcessor', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let canvasManager: CanvasManager;
  let connection: Connection;
  let imageUtil: ImageUtil;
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

    imageUtil = MockService(ImageUtil);
    spyOnAllFunctions(imageUtil);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    spyOnAllFunctions(fabric);

    spyOnAllFunctions(libs);

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        { provide: AnnotationObjectLoader, useFactory: () => annotationObjectLoader },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: Connection, useFactory: () => connection },
        { provide: ImageUtil, useFactory: () => imageUtil },
        { provide: LegendProcessor, useFactory: () => legendProcessor },
      ],
    });

    exportProcessor = TestBed.inject(ExportProcessor);
  });

  describe('createCanvasForExport', () => {
    it('should return a canvas with given annotations and svg background drawing', async () => {
      // ARRANGE
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth'),
        setHeight: jasmine.createSpy('canvas.setHeight'),
        setBackgroundImage: jasmine.createSpy('canvas.setBackgroundImage'),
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

      (imageUtil.loadImage as jasmine.Spy).and.returnValue({
        width: 640,
        height: 480,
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

      expect(imageUtil.loadImage).toHaveBeenCalledWith('test-image-path?_');
      expect(canvas.setBackgroundImage).toHaveBeenCalledWith(fabricImage, null, { originX: 'left', originY: 'top' });
      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas });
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

    it('should return a canvas with given annotations and png background drawing', async () => {
      // ARRANGE
      const canvas = {
        add: jasmine.createSpy('canvas.add'),
        setWidth: jasmine.createSpy('canvas.setWidth'),
        setHeight: jasmine.createSpy('canvas.setHeight'),
        setBackgroundImage: jasmine.createSpy('canvas.setBackgroundImage'),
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

      (imageUtil.loadImage as jasmine.Spy).and.returnValue({
        width: 640,
        height: 480,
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
        } as Drawing,
        annotationGroups
      );

      // ASSERT
      expect(result).toBe(canvas);

      expect(imageUtil.loadImage).toHaveBeenCalledWith('test-image-path?_');
      expect(canvas.setBackgroundImage).toHaveBeenCalledWith(fabricImage, null, { originX: 'left', originY: 'top' });
      expect(canvas.setWidth).toHaveBeenCalledWith(640);
      expect(canvas.setHeight).toHaveBeenCalledWith(480);

      expect(annotationObjectLoader.load).toHaveBeenCalledWith(annotationGroups, { canvas });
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
      const canvas = {
        add: () => {},
        setWidth: jasmine.createSpy('canvas.setWidth'),
        setHeight: jasmine.createSpy('canvas.setWidth'),
        setBackgroundImage: jasmine.createSpy('canvas.setBackgroundImage'),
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

      (imageUtil.loadImage as jasmine.Spy).and.returnValue({
        width: 640,
        height: 480,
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

      expect(legendProcessor.generateActiveLegendOnCanvas).toHaveBeenCalledWith(drawing, loadedObjects, canvas);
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
