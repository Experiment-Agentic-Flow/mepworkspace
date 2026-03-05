import { TestBed } from '@angular/core/testing';
import { PdfLoader, PdfRenderer, RenderViewport } from '@hcworkspace/shared/utilities/pdf';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { PDFPageProxy, RenderTask } from 'pdfjs-dist';
import Config from '../config/config';
import { FabricPdfRenderer } from './fabric-pdf-renderer';

describe('PdfRenderer', () => {
  let pdfLoader: PdfLoader;
  let pdfRenderer: PdfRenderer;
  let fabricPdfRenderer: FabricPdfRenderer;
  let pdfPageProxy: PDFPageProxy;
  let renderTask: RenderTask;

  beforeEach(() => {
    renderTask = {
      cancel: jest.fn().mockName('cancel') as any,
      promise: Promise.resolve(),
    } as RenderTask;

    pdfPageProxy = {
      getViewport: jest
        .fn()
        .mockName('getViewport')
        .mockImplementation(function ({ scale, offsetX, offsetY }) {
          if (offsetX || offsetY) {
            return { height: 100 * scale + offsetX, width: 200 * scale + offsetY };
          }
          return { height: 100 * scale, width: 200 * scale };
        }) as any,
      render: jest
        .fn()
        .mockName('render')
        .mockImplementation(function () {
          return renderTask;
        }) as any,
    } as PDFPageProxy;

    pdfLoader = MockService(PdfLoader);
    jest.spyOn(pdfLoader, 'loadPdfPage').mockImplementation(async function <T>(
      pdfFilePath: string,
      pageNumber: number,
      callback: (page: PDFPageProxy) => T | Promise<T>
    ) {
      return callback(pdfPageProxy);
    });

    pdfRenderer = MockService(PdfRenderer);
    jest
      .spyOn(pdfRenderer, 'renderPdfToCanvas')
      .mockImplementation(
        async (pdfFilePath: string, dpi: number, targetViewport: RenderViewport, pageNumber: number) => {
          const canvas = document.createElement('canvas');
          canvas.width = targetViewport.width;
          canvas.height = targetViewport.height;
          return canvas;
        }
      );

    const fakeImageConstructor = function (canvas) {
      this.testingCanvas = canvas;
      this.scale = jest.fn().mockName('scale');
      return this as fabric.Image;
    };

    jest.spyOn(fabric, 'Image').mockImplementation(fakeImageConstructor);

    TestBed.configureTestingModule({
      providers: [
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: PdfRenderer, useValue: pdfRenderer },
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

      const latestRenderArgs = jest.spyOn(pdfPageProxy, 'render').mock.lastCall[0];
      expect(latestRenderArgs.viewport).toEqual({ height: 500, width: 1000 });

      expect((generatedImage as any).testingCanvas).toEqual(latestRenderArgs.canvas);

      const latestGeneratedImageArgs = jest.spyOn(generatedImage, 'scale').mock.lastCall[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.26666666666666666);
    });
  });

  describe('getMaxZoomLevel()', () => {
    it('should keep zoom level = Config.MAX_ZOOM_LEVEL = 5 if view port dimensions < (10800 x 15266)', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = jest.spyOn(pdfPageProxy, 'getViewport').mock.lastCall[0];

      expect(latestViewPortArgs.scale).toEqual(Config.MAX_ZOOM_LEVEL);
    });

    it('should calculate zoom level if view port dimensions > (10800 x 15266)', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      pdfPageProxy.getViewport = jest.fn().mockReturnValue({ height: 15000, width: 20000 });

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = jest.spyOn(pdfPageProxy, 'getViewport').mock.lastCall[0];

      expect(latestViewPortArgs.scale).toEqual(3.6);
    });

    it('should calculate zoom level if view port dimensions > (10800 x 15266) and height > width', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;

      pdfPageProxy.getViewport = jest.fn().mockReturnValue({ height: 17000, width: 16000 });

      await fabricPdfRenderer.renderPdfV1(pdfFilePath, 150, pageNumber);

      const latestViewPortArgs = jest.spyOn(pdfPageProxy, 'getViewport').mock.lastCall[0];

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

      const latestGeneratedImageArgs = jest.spyOn(generatedImage, 'scale').mock.lastCall[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.25);

      expect((generatedImage as any).testingCanvas.width).toBe(300);
      expect((generatedImage as any).testingCanvas.height).toBe(600);
    });
  });
});
