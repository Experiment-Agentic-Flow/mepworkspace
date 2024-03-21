import { TestBed } from '@angular/core/testing';
import { PdfLoader, RenderViewport } from '@hcworkspace/shared/utilities/pdf';
import { MockService } from 'ng-mocks';
import { PDFPageProxy, RenderTask } from 'pdfjs-dist';
import Config from '../config/config';
import { FabricPdfRenderer } from './fabric-pdf-renderer';

describe('PdfRenderer', () => {
  let pdfLoader: PdfLoader;
  let fabricPdfRenderer: FabricPdfRenderer;
  let pdfPageProxy: PDFPageProxy;
  let renderTask: RenderTask;

  beforeEach(() => {
    renderTask = {
      cancel: jasmine.createSpy('cancel') as any,
      promise: Promise.resolve(),
    } as RenderTask;

    pdfPageProxy = {
      getViewport: jasmine.createSpy('getViewport').and.callFake(function ({ scale, offsetX, offsetY }) {
        if (offsetX || offsetY) {
          return { height: 100 * scale + offsetX, width: 200 * scale + offsetY };
        }
        return { height: 100 * scale, width: 200 * scale };
      }) as any,
      render: jasmine.createSpy('render').and.callFake(function () {
        return renderTask;
      }) as any,
    } as PDFPageProxy;

    pdfLoader = MockService(PdfLoader);
    spyOn(pdfLoader, 'loadPdfPage').and.callFake(async function <T>(
      pdfFilePath: string,
      pageNumber: number,
      callback: (page: PDFPageProxy) => T | Promise<T>
    ) {
      return callback(pdfPageProxy);
    });

    const fakeImageConstructor = function (canvas) {
      this.testingCanvas = canvas;
      this.scale = jasmine.createSpy('scale');
      return this as fabric.Image;
    };

    spyOn(fabric, 'Image').and.callFake(fakeImageConstructor);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: PdfLoader,
          useValue: pdfLoader,
        },
        // TODO: mock PdfRenderer
      ],
    });
    fabricPdfRenderer = TestBed.inject(FabricPdfRenderer);
  });

  describe('renderPdfV1', () => {
    it('should generate fabric image from given PDF', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      const generatedImage = await fabricPdfRenderer.renderPdfV1(pdfFilePath, 96, pageNumber);

      expect(pdfPageProxy.render).toHaveBeenCalled();

      const latestRenderArgs = (pdfPageProxy.render as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestRenderArgs.viewport).toEqual({ height: 500, width: 1000 });

      expect((generatedImage as any).testingCanvas).toEqual(latestRenderArgs.canvasContext.canvas);

      const latestGeneratedImageArgs = (generatedImage.scale as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.26666666666666666);
    });
  });

  describe('getMaxZoomLevel()', async () => {
    it('should keep zoom level = Config.MAX_ZOOM_LEVEL = 5 if view port dimensions < (10800 x 15266)', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

      expect(latestViewPortArgs.scale).toEqual(Config.MAX_ZOOM_LEVEL);
    });

    it('should calculate zoom level if view port dimensions > (10800 x 15266)', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      (pdfPageProxy.getViewport as jasmine.Spy).and.returnValue({ height: 15000, width: 20000 });

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

      expect(latestViewPortArgs.scale).toEqual(3.6);
    });

    it('should calculate zoom level if view port dimensions > (10800 x 15266) and height > width', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      (pdfPageProxy.getViewport as jasmine.Spy).and.returnValue({ height: 17000, width: 16000 });

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

      expect(latestViewPortArgs.scale).toEqual(3.375);
    });
  });

  describe('renderPdfV2', () => {
    it('should generate fabric image from given PDF', async () => {
      const pdfFilePath = 'testUrl';
      const targetViewport: RenderViewport = {
        height: 600,
        scale: 4,
        width: 300,
        left: 9,
        top: -5,
        origin: 'center',
        xOrientation: 'right-to-left',
        yOrientation: 'bottom-to-top',
      };
      const pageNumber = 0;

      const generatedImage = await fabricPdfRenderer.renderPdfV2(pdfFilePath, 96, targetViewport, pageNumber);

      expect(pdfPageProxy.render).toHaveBeenCalled();

      const latestGeneratedImageArgs = (generatedImage.scale as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.25);

      const firstViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.first().args[0];
      expect(firstViewPortArgs.scale).toBeCloseTo(5.33);
      expect(firstViewPortArgs.offsetX).toBeUndefined();
      expect(firstViewPortArgs.offsetY).toBeUndefined();

      const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestViewPortArgs.scale).toBeCloseTo(5.33);
      expect(latestViewPortArgs.offsetX).toBeCloseTo(-524, 0);
      expect(latestViewPortArgs.offsetY).toBeCloseTo(-272, 0);

      const latestRenderArgs = (pdfPageProxy.render as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestRenderArgs.viewport.height).toBe(9);
      expect(latestRenderArgs.viewport.width).toBeCloseTo(795);
      expect(latestRenderArgs.canvasContext.canvas.height).toBe(600);
      expect(latestRenderArgs.canvasContext.canvas.width).toBe(300);

      expect((generatedImage as any).testingCanvas).toEqual(latestRenderArgs.canvasContext.canvas);
    });
  });
});
