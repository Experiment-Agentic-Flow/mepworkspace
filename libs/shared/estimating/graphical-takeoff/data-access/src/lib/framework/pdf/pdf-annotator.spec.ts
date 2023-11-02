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
    spyOn(pdfLoader, 'loadPdfDoc').and.callFake(async function <T>(
      pdfFilePath: string,
      callback: (page: PDFDocumentProxy) => T | Promise<T>
    ) {
      return callback(pdfDocumentProxy);
    });

    (libs as any).pdfjsLib = {
      GlobalWorkerOptions: {
        workerSrc: '://worker.js',
      },
      getDocument: jasmine.createSpy('getDocument').and.callFake(function () {
        const pdfDocumentLoadingTask = {
          destroy: jasmine.createSpy('pdfDocumentLoadingTask.destroy') as any,
          promise: Promise.resolve(pdfDocumentProxy),
        } as PDFDocumentLoadingTask;
        return pdfDocumentLoadingTask;
      }),
    };

    pdfDocumentProxy = {
      getPage: jasmine.createSpy('getPage').and.callFake(function () {
        return Promise.resolve(pdfPageProxy);
      }) as any,
      annotationStorage: {
        setValue: jasmine.createSpy('setValue') as any,
      },
      saveDocument: jasmine.createSpy('saveDocument').and.callFake(function () {
        return Promise.resolve(new Uint8Array([34]));
      }) as any,
    } as PDFDocumentProxy;

    pageViewport = { viewBox: [0, 0, 3024, 2160], rotation: 90 } as PageViewport;
    pdfPageProxy = {
      getViewport: jasmine.createSpy('getViewport').and.callFake(function () {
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
      spyOn(window, 'createImageBitmap').and.callFake(() =>
        Promise.resolve({ height: 4500, width: 6300 } as ImageBitmap)
      );
      const expectedBitmapAnnotation = {
        annotationType: 13,
        bitmap: { height: 4500, width: 6300 },
        bitmapId: 'bitmap-id',
        isSvg: false,
        pageIndex: 0,
        rect: pageViewport.viewBox,
        rotation: pageViewport.rotation,
        structTreeParentId: null,
      };

      const blob = await pdfAnnotator.annotatePdf('drawing.pdf', image);

      expect(window.createImageBitmap as any).toHaveBeenCalledWith(image);
      expect(expectedBitmapAnnotation.rect).toEqual([0, 0, 3024, 2160]);
      expect(expectedBitmapAnnotation.rotation).toEqual(90);
      expect(pdfDocumentProxy.annotationStorage.setValue).toHaveBeenCalledWith(
        'pdfjs_internal_editor_' + 'bitmap-annotation-id',
        expectedBitmapAnnotation
      );
      expect(blob.type).toEqual('application/pdf');
      expect(new Uint8Array(await blob.arrayBuffer())).toEqual(new Uint8Array([34]));
    });
  });
});
