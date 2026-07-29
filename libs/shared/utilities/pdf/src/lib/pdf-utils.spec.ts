import { PdfUtils } from './pdf-utils';
import { PdfLoader } from './pdf-loader';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

describe('PdfUtils', () => {
  let pdfUtils: PdfUtils;
  let pdfLoader: PdfLoader;
  let pdfDocumentProxy: PDFDocumentProxy;
  let pdfPageProxy: PDFPageProxy;

  beforeEach(() => {
    pdfDocumentProxy = {
      getPage: jest
        .fn()
        .mockName('getPage')
        .mockImplementation(function () {
          return Promise.resolve(pdfPageProxy);
        }) as any,
    } as PDFDocumentProxy;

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
    } as PDFPageProxy;

    pdfLoader = MockService(PdfLoader);
    jest.spyOn(pdfLoader, 'loadPdfDoc').mockImplementation(async function <T>(
      pdfFilePath: string,
      callback: (page: PDFDocumentProxy) => T | Promise<T>
    ) {
      return callback(pdfDocumentProxy);
    });

    TestBed.configureTestingModule({ providers: [{ provide: PdfLoader, useValue: pdfLoader }] });
    pdfUtils = TestBed.inject(PdfUtils);
  });

  it('should be created', () => {
    expect(pdfUtils).toBeTruthy();
  });

  describe('getDimensions', () => {
    it('should return the dimensions of the PDF when dpi is 72', async () => {
      const pdfPath = 'pdfPath';
      const dpi = 72;

      const dimensions = await pdfUtils.getDimensions(pdfPath, dpi);

      expect(dimensions).toEqual({ width: 200, height: 100 });
    });

    it('should return the dimensions of the PDF when dpi is 150', async () => {
      const pdfPath = 'pdfPath';
      const dpi = 150;

      const dimensions = await pdfUtils.getDimensions(pdfPath, dpi);

      expect(dimensions.width).toBeCloseTo(416.67, 2);
      expect(dimensions.height).toBeCloseTo(208.33, 2);
    });
  });
});
