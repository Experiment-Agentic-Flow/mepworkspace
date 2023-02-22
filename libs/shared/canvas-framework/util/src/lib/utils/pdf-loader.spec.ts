import { TestBed } from '@angular/core/testing';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import Config from '../config/config';
import { libs, PdfLoader } from './pdf-loader';

describe('PdfLoader', () => {
  let pdfLoader: PdfLoader;
  let pdfPageProxy: PDFPageProxy;
  let pdfDocumentProxy: PDFDocumentProxy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PdfLoader],
    });

    pdfLoader = TestBed.inject(PdfLoader);

    pdfPageProxy = {
      getViewport: jasmine.createSpy('getViewport').and.callFake(function ({ scale }) {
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

    (libs as any).pdfjsLib = {
      GlobalWorkerOptions: {
        workerSrc: '://worker.js',
      },
      getDocument: jasmine.createSpy('getDocument').and.callFake(function () {
        return {
          promise: Promise.resolve(pdfDocumentProxy),
        };
      }),
    };

    const fakeImageConstructor = function (canvas) {
      this.testingCanvas = canvas;
      this.scale = jasmine.createSpy('scale');
      return this as fabric.Image;
    };

    spyOn(fabric, 'Image').and.callFake(fakeImageConstructor);
  });

  describe('loadPdf', () => {
    it('should generate fabric image from given PDF', async () => {
      const pdfFilePath = 'testUrl';
      const pageNumber = 0;
      const generatedImage = await pdfLoader.loadPdf(pdfFilePath, pageNumber);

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
        await pdfLoader.loadPdf(pdfFilePath, pageNumber);

        const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

        expect(latestViewPortArgs.scale).toEqual(Config.MAX_ZOOM_LEVEL);
      });

      it('should calculate zoom level if view port dimensions > (10800 x 15266)', async () => {
        const pdfFilePath = 'testUrl';
        const pageNumber = 0;

        (pdfPageProxy.getViewport as jasmine.Spy).and.returnValue({ height: 15000, width: 20000 });

        await pdfLoader.loadPdf(pdfFilePath, pageNumber);

        const latestViewPortArgs = (pdfPageProxy.getViewport as jasmine.Spy).calls.mostRecent().args[0];

        expect(latestViewPortArgs.scale).toEqual(3.6);
      });
    });
  });
});
