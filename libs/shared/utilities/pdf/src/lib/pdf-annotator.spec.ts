import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy, PageViewport } from 'pdfjs-dist';
import { PdfAnnotator } from './pdf-annotator';
import { PdfLoader, libs } from './pdf-loader';

describe('PdfAnnotator', () => {
  let pdfAnnotator: PdfAnnotator;
  let pdfLoader: PdfLoader;
  let pdfPageProxy: PDFPageProxy;
  let pdfDocumentProxy: PDFDocumentProxy;
  let pageViewport: PageViewport;

  beforeEach(() => {
    pdfLoader = MockService(PdfLoader);
    jest
      .spyOn(pdfLoader, 'loadPdfDoc')
      .mockImplementation(async function <T>(
        pdfFilePath: string,
        callback: (page: PDFDocumentProxy) => T | Promise<T>
      ) {
        return callback(pdfDocumentProxy);
      });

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
          return pdfDocumentLoadingTask;
        }),
    };

    pdfDocumentProxy = {
      getPage: jest
        .fn()
        .mockName('getPage')
        .mockImplementation(function () {
          return Promise.resolve(pdfPageProxy);
        }) as any,
      annotationStorage: {
        setValue: jest.fn().mockName('setValue') as any,
      },
      saveDocument: jest
        .fn()
        .mockName('saveDocument')
        .mockImplementation(function () {
          return Promise.resolve(new Uint8Array([34]));
        }) as any,
    } as PDFDocumentProxy;

    pageViewport = { viewBox: [0, 0, 3024, 2160], rotation: 90 } as PageViewport;
    pdfPageProxy = {
      getViewport: jest
        .fn()
        .mockName('getViewport')
        .mockImplementation(function () {
          return pageViewport;
        }) as any,
    } as PDFPageProxy;

    TestBed.configureTestingModule({ providers: [{ provide: PdfLoader, useValue: pdfLoader }] });
    pdfAnnotator = TestBed.inject(PdfAnnotator);
  });

  it('should be created', () => {
    expect(pdfAnnotator).toBeTruthy();
  });

  describe('annotatePdf', () => {
    it('should create blob from the document', async () => {
      const image = new Image(6300, 4500);
      window['createImageBitmap'] ||= function () {} as any;
      jest
        .spyOn(window, 'createImageBitmap')
        .mockImplementation(() => Promise.resolve({ height: 4500, width: 6300 } as ImageBitmap));
      const expectedBitmapAnnotation = {
        annotationType: 13,
        bitmap: { height: 4500, width: 6300 },
        bitmapId: 'bitmap-id',
        isSvg: false,
        pageIndex: 0,
        rect: [0, 0, 3024, 2160],
        rotation: 90,
        structTreeParentId: null,
      };

      const blob = await pdfAnnotator.annotatePdf('drawing.pdf', image);

      expect(window.createImageBitmap as any).toHaveBeenCalledWith(image);
      expect(pdfDocumentProxy.annotationStorage.setValue).toHaveBeenCalledWith(
        'pdfjs_internal_editor_' + 'bitmap-annotation-id',
        expectedBitmapAnnotation
      );
      expect(blob.type).toEqual('application/pdf');

      // TODO: verify blob parts
      // expect(new Uint8Array(await blob.arrayBuffer())).toEqual(new Uint8Array([34]));
    });
  });
});
