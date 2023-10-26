import { TestBed } from '@angular/core/testing';
import { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import Config from '../config/config';
import { libs, PdfLoader, RenderViewport } from './pdf-renderer';

describe('PdfLoader', () => {
  let pdfLoader: PdfLoader;
  let pdfPageProxy: PDFPageProxy;
  let pdfDocumentProxy: PDFDocumentProxy;
  let pdfDocumentLoadingTasks: PDFDocumentLoadingTask[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PdfLoader],
    });

    pdfLoader = TestBed.inject(PdfLoader);

    pdfPageProxy = {
      getViewport: jasmine.createSpy('getViewport').and.callFake(function ({ scale, offsetX, offsetY }) {
        if (offsetX || offsetY) {
          return { height: 100 * scale + offsetX, width: 200 * scale + offsetY };
        }
        return { height: 100 * scale, width: 200 * scale };
      }) as any,
      render: jasmine.createSpy('render').and.callFake(function () {
        return {
          promise: Promise.resolve(),
        };
      }) as any,
    } as PDFPageProxy;

    pdfDocumentProxy = {
      getPage: jasmine.createSpy('getPage').and.callFake(function () {
        return Promise.resolve(pdfPageProxy);
      }) as any,
    } as PDFDocumentProxy;

    pdfDocumentLoadingTasks = [];

    (libs as any).pdfjsLib = {
      GlobalWorkerOptions: {
        workerSrc: '://worker.js',
      },
      getDocument: jasmine.createSpy('getDocument').and.callFake(function () {
        const pdfDocumentLoadingTask = {
          destroy: jasmine.createSpy('pdfDocumentLoadingTask.destroy') as any,
          promise: Promise.resolve(pdfDocumentProxy),
        } as PDFDocumentLoadingTask;
        pdfDocumentLoadingTasks.push(pdfDocumentLoadingTask);
        console.warn('getDocument', pdfDocumentLoadingTask, ...arguments);
        return pdfDocumentLoadingTask;
      }),
    };

    const fakeImageConstructor = function (canvas) {
      this.testingCanvas = canvas;
      this.scale = jasmine.createSpy('scale');
      return this as fabric.Image;
    };

    spyOn(fabric, 'Image').and.callFake(fakeImageConstructor);
  });

  describe('loadPdfV1', () => {
    it('should generate fabric image from given PDF', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;
      const generatedImage = await pdfLoader.loadPdfV1(pdfFilePath, 96, pageNumber);

      expect(libs.pdfjsLib.GlobalWorkerOptions.workerSrc).toEqual('assets/pdf.worker.js');
      expect(pdfPageProxy.render).toHaveBeenCalled();

      const latestRenderArgs = (pdfPageProxy.render as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestRenderArgs.viewport).toEqual({ height: 500, width: 1000 });

      expect((generatedImage as any).testingCanvas).toEqual(latestRenderArgs.canvasContext.canvas);

      const latestGeneratedImageArgs = (generatedImage.scale as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.26666666666666666);
    });

    describe('getMaxZoomLevel()', async () => {
      it('should keep zoom level = Config.MAX_ZOOM_LEVEL = 5 if view port dimensions < (10800 x 15266)', async () => {
        const pdfFilePath = 'testUrl';
        const pageNumber = 0;
        await pdfLoader.loadPdfV1(pdfFilePath, 150, pageNumber);

        const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

        expect(latestViewPortArgs.scale).toEqual(Config.MAX_ZOOM_LEVEL);
      });

      it('should calculate zoom level if view port dimensions > (10800 x 15266)', async () => {
        const pdfFilePath = 'testUrl';
        const pageNumber = 0;

        (pdfPageProxy.getViewport as jasmine.Spy).and.returnValue({ height: 15000, width: 20000 });

        await pdfLoader.loadPdfV1(pdfFilePath, 150, pageNumber);

        const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

        expect(latestViewPortArgs.scale).toEqual(3.6);
      });
    });

    it('should destroy a previously created PDF.js worker thread', async () => {
      const load1 = pdfLoader.loadPdfV1('url1', 150);
      const load2 = pdfLoader.loadPdfV1('url1', 150);
      const load3 = pdfLoader.loadPdfV1('url2', 150);

      await Promise.all([load1, load2, load3]);

      expect(pdfDocumentLoadingTasks.length).toBe(2);
      expect(pdfDocumentLoadingTasks[0].destroy).toHaveBeenCalled();
      expect(pdfDocumentLoadingTasks[1].destroy).not.toHaveBeenCalled();
    });

    it('should log to console if "Rendering cancelled, page 1" is thrown', async () => {
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw new Error('Rendering cancelled, page 1');
      });
      spyOn(console, 'log');

      const result = await pdfLoader.loadPdfV1('url', 150);

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Worker was destroyed" is thrown', async () => {
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw new Error('Worker was destroyed');
      });
      spyOn(console, 'log');

      const result = await pdfLoader.loadPdfV1('url', 150);

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should rethrow if an unknown error is thrown', (done) => {
      const unknownError = new Error('😢');
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw unknownError;
      });

      pdfLoader.loadPdfV1('url', 150).catch((err) => {
        expect(err).toBe(unknownError);
        done();
      });
    });
  });

  describe('loadPdfV2', () => {
    it('should generate fabric image from given PDF', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;
      const targetViewport: RenderViewport = { height: 600, scale: 4, width: 300, x: 9, y: -5 };
      const generatedImage = await pdfLoader.loadPdfV2(pdfFilePath, 96, targetViewport, pageNumber);

      expect(libs.pdfjsLib.GlobalWorkerOptions.workerSrc).toEqual('assets/pdf.worker.js');
      expect(pdfPageProxy.render).toHaveBeenCalled();

      const latestGeneratedImageArgs = (generatedImage.scale as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestGeneratedImageArgs).toBeCloseTo(0.25);

      const firstViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.first().args[0];
      expect(firstViewPortArgs.scale).toBeCloseTo(5.33);
      expect(firstViewPortArgs.offsetX).toBeUndefined();
      expect(firstViewPortArgs.offsetY).toBeUndefined();

      const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestViewPortArgs.scale).toBeCloseTo(5.33);
      expect(latestViewPortArgs.offsetX).toBeCloseTo(75.667);
      expect(latestViewPortArgs.offsetY).toBeCloseTo(28.33);

      const latestRenderArgs = (pdfPageProxy.render as jasmine.Spy).calls.mostRecent().args[0];
      expect(latestRenderArgs.viewport.height).toBe(609);
      expect(latestRenderArgs.viewport.width).toBe(1095);
      expect(latestRenderArgs.canvasContext.canvas.height).toBe(600);
      expect(latestRenderArgs.canvasContext.canvas.width).toBe(300);

      expect((generatedImage as any).testingCanvas).toEqual(latestRenderArgs.canvasContext.canvas);
    });

    it('should destroy a previously created PDF.js worker thread', async () => {
      const pageNumber = 0;
      const targetViewport: RenderViewport = { height: 600, scale: 4, width: 300, x: 9, y: -5 };
      const load1 = pdfLoader.loadPdfV2('url1', 96, targetViewport, pageNumber);
      const load2 = pdfLoader.loadPdfV2('url1', 96, targetViewport, pageNumber);
      const load3 = pdfLoader.loadPdfV2('url2', 96, targetViewport, pageNumber);

      await Promise.all([load1, load2, load3]);

      expect(pdfDocumentLoadingTasks.length).toBe(2);
      expect(pdfDocumentLoadingTasks[0].destroy).toHaveBeenCalled();
      expect(pdfDocumentLoadingTasks[1].destroy).not.toHaveBeenCalled();
    });

    it('should log to console if "Rendering cancelled, page 1" is thrown', async () => {
      const pageNumber = 0;
      const targetViewport: RenderViewport = { height: 600, scale: 4, width: 300, x: 9, y: -5 };
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw new Error('Rendering cancelled, page 1');
      });
      spyOn(console, 'log');

      const result = await pdfLoader.loadPdfV2('url', 96, targetViewport, pageNumber);

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Worker was destroyed" is thrown', async () => {
      const pageNumber = 0;
      const targetViewport: RenderViewport = { height: 600, scale: 4, width: 300, x: 9, y: -5 };
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw new Error('Worker was destroyed');
      });
      spyOn(console, 'log');

      const result = await pdfLoader.loadPdfV2('url', 96, targetViewport, pageNumber);

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should rethrow if an unknown error is thrown', (done) => {
      const pageNumber = 0;
      const targetViewport: RenderViewport = { height: 600, scale: 4, width: 300, x: 9, y: -5 };
      const unknownError = new Error('😢');
      (pdfDocumentProxy.getPage as jasmine.Spy).and.callFake(function () {
        throw unknownError;
      });

      pdfLoader.loadPdfV2('url', 96, targetViewport, pageNumber).catch((err) => {
        expect(err).toBe(unknownError);
        done();
      });
    });
  });
});
