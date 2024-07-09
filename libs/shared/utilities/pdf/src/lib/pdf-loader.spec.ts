import { TestBed } from '@angular/core/testing';
import { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import { PdfLoader, libs } from './pdf-loader';

describe('PdfLoader', () => {
  let pdfDocumentProxy: PDFDocumentProxy;
  let pdfPageProxy: PDFPageProxy;
  let pdfDocumentLoadingTasks: PDFDocumentLoadingTask[];

  beforeEach(() => {
    pdfDocumentLoadingTasks = [];

    (libs as any).pdfjsLib = {
      GlobalWorkerOptions: {
        workerSrc: '://worker.js',
      },
      getDocument: jest
        .fn()
        .mockName('getDocument')
        .mockImplementation(function () {
          const pdfDocumentLoadingTask = {
            destroy: jest.fn().mockName('pdfDocumentLoadingTask.destroy') as any,
            promise: Promise.resolve(pdfDocumentProxy),
          } as PDFDocumentLoadingTask;
          pdfDocumentLoadingTasks.push(pdfDocumentLoadingTask);
          // console.warn('getDocument', pdfDocumentLoadingTask, ...arguments);
          return pdfDocumentLoadingTask;
        }),
    };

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
          return {
            promise: Promise.resolve(),
          };
        }) as any,
    } as PDFPageProxy;

    pdfDocumentProxy = {
      getPage: jest
        .fn()
        .mockName('getPage')
        .mockImplementation(function () {
          return Promise.resolve(pdfPageProxy);
        }) as any,
    } as PDFDocumentProxy;

    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('loadPdfPage', () => {
    it('should return the callback result', async () => {
      const callbackResult = 'callbackResult';
      const callback = jest.fn().mockName('callback').mockReturnValue(callbackResult);

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfPage('url1', 1, callback);

      expect(callback).toHaveBeenCalledWith(pdfPageProxy);
      expect(result).toBe(callbackResult);
    });

    it('should destroy a previously created PDF.js worker thread', async () => {
      const pdfLoader = TestBed.inject(PdfLoader);
      const load1 = pdfLoader.loadPdfPage('url1', 1, () => {});
      const load2 = pdfLoader.loadPdfPage('url1', 1, () => {});
      const load3 = pdfLoader.loadPdfPage('url2', 1, () => {});

      await Promise.all([load1, load2, load3]);

      expect(libs.pdfjsLib.GlobalWorkerOptions.workerSrc).toEqual('assets/pdf.worker.mjs');
      expect(pdfDocumentLoadingTasks.length).toBe(2);
      expect(pdfDocumentLoadingTasks[0].destroy).toHaveBeenCalled();
      expect(pdfDocumentLoadingTasks[1].destroy).not.toHaveBeenCalled();
    });

    it('should log to console if "Rendering cancelled, page 1" is thrown', async () => {
      (pdfDocumentProxy.getPage as jest.Mock).mockImplementation(function () {
        throw new Error('Rendering cancelled, page 1');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfPage('url1', 1, () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Worker was destroyed" is thrown', async () => {
      (pdfDocumentProxy.getPage as jest.Mock).mockImplementation(function () {
        throw new Error('Worker was destroyed');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfPage('url1', 1, () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Rendering cancelled, page 1" is thrown', async () => {
      (pdfDocumentProxy.getPage as jest.Mock).mockImplementation(function () {
        throw new Error('Rendering cancelled, page 1');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfPage('url1', 1, () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should rethrow if an unknown error is thrown', async () => {
      const unknownError = new Error('😢');
      (pdfDocumentProxy.getPage as jest.Mock).mockImplementation(function () {
        throw unknownError;
      });

      const pdfLoader = TestBed.inject(PdfLoader);
      await pdfLoader
        .loadPdfPage('url1', 1, () => {})
        .catch((err) => {
          expect(err).toBe(unknownError);
        });
    });
  });

  describe('loadPdfDoc', () => {
    it('should return the callback result', async () => {
      const callbackResult = 'callbackResult';
      const callback = jest.fn().mockName('callback').mockReturnValue(callbackResult);

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfDoc('url1', callback);

      expect(callback).toHaveBeenCalledWith(pdfDocumentProxy);
      expect(result).toBe(callbackResult);
    });

    it('should destroy a previously created PDF.js worker thread', async () => {
      const pdfLoader = TestBed.inject(PdfLoader);
      const load1 = pdfLoader.loadPdfDoc('url1', () => {});
      const load2 = pdfLoader.loadPdfDoc('url1', () => {});
      const load3 = pdfLoader.loadPdfDoc('url2', () => {});

      await Promise.all([load1, load2, load3]);

      expect(libs.pdfjsLib.GlobalWorkerOptions.workerSrc).toEqual('assets/pdf.worker.mjs');
      expect(pdfDocumentLoadingTasks.length).toBe(2);
      expect(pdfDocumentLoadingTasks[0].destroy).toHaveBeenCalled();
      expect(pdfDocumentLoadingTasks[1].destroy).not.toHaveBeenCalled();
    });

    it('should log to console if "Rendering cancelled" is thrown', async () => {
      ((libs as any).pdfjsLib.getDocument as jest.Mock).mockImplementation(function () {
        throw new Error('Rendering cancelled');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfDoc('url1', () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Worker was destroyed" is thrown', async () => {
      ((libs as any).pdfjsLib.getDocument as jest.Mock).mockImplementation(function () {
        throw new Error('Worker was destroyed');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfDoc('url1', () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should log to console if "Rendering cancelled, page 1" is thrown', async () => {
      ((libs as any).pdfjsLib.getDocument as jest.Mock).mockImplementation(function () {
        throw new Error('Rendering cancelled, page 1');
      });
      jest.spyOn(console, 'log');

      const pdfLoader = TestBed.inject(PdfLoader);
      const result = await pdfLoader.loadPdfDoc('url1', () => {});

      expect(result).toBeFalsy();
      expect(console.log).toHaveBeenCalledWith('Load PDF cancelled.');
    });

    it('should rethrow if an unknown error is thrown', async () => {
      const unknownError = new Error('😢');
      ((libs as any).pdfjsLib.getDocument as jest.Mock).mockImplementation(function () {
        throw unknownError;
      });

      const pdfLoader = TestBed.inject(PdfLoader);
      await pdfLoader
        .loadPdfDoc('url1', () => {})
        .catch((err) => {
          expect(err).toBe(unknownError);
        });
    });
  });

  describe('isSupported', () => {
    it('should return true if the "getTransform" method is defined on context canvas', () => {
      const canvasContext = { getTransform: () => {} };
      const canvas = {
        remove: jest.fn().mockName('DOM.element.remove'),
        getContext: jest.fn().mockName('canvas.getContext').mockReturnValue(canvasContext),
      } as any as HTMLCanvasElement;

      const createElementSpy = jest.spyOn(document, 'createElement').mockReturnValue(canvas);

      const pdfLoader = TestBed.inject(PdfLoader);

      expect(pdfLoader.isSupported).toEqual(true);
      expect(createElementSpy).toHaveBeenCalledTimes(1);
      expect(canvas.getContext).toHaveBeenCalledTimes(1);
      expect(canvas.remove).toHaveBeenCalledTimes(1);
    });

    it('should return false if the "getTransform" method is not defined on context canvas', () => {
      const canvasContext = {};
      const canvas = {
        remove: jest.fn().mockName('DOM.element.remove'),
        getContext: jest.fn().mockName('canvas.getContext').mockReturnValue(canvasContext),
      } as any as HTMLCanvasElement;

      const createElementSpy = jest.spyOn(document, 'createElement').mockReturnValue(canvas);

      const pdfLoader = TestBed.inject(PdfLoader);

      expect(pdfLoader.isSupported).toEqual(false);
      expect(createElementSpy).toHaveBeenCalledTimes(1);
      expect(canvas.getContext).toHaveBeenCalledTimes(1);
      expect(canvas.remove).toHaveBeenCalledTimes(1);
    });
  });
});
