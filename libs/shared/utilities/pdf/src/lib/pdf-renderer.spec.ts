import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { PDFPageProxy } from 'pdfjs-dist';
import { PdfLoader } from './pdf-loader';
import { PdfRenderer, RenderViewport } from './pdf-renderer';

describe('PdfRenderer', () => {
  let pdfLoader: PdfLoader;
  let pdfPageProxy: PDFPageProxy;
  let pdfRenderer: PdfRenderer;

  beforeEach(() => {
    pdfPageProxy = {
      getViewport: jest
        .fn()
        .mockName('getViewport')
        .mockImplementation(({ scale, offsetX, offsetY }) => {
          if (offsetX || offsetY) {
            return { height: 100 * scale + offsetX, width: 200 * scale + offsetY };
          }
          return { height: 100 * scale, width: 200 * scale };
        }) as any,
      render: jest
        .fn()
        .mockName('render')
        .mockImplementation(() => {
          return {
            promise: Promise.resolve(),
          };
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

    TestBed.configureTestingModule({ providers: [{ provide: PdfLoader, useValue: pdfLoader }] });

    pdfRenderer = TestBed.inject(PdfRenderer);
  });

  it('should be created', () => {
    expect(pdfRenderer).toBeTruthy();
  });

  it('should render PDF without a target viewport', async () => {
    const canvas = await pdfRenderer.renderPdfToCanvas('test.pdf', 144);

    expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 2 });
    expect(canvas.width).toBe(400);
    expect(canvas.height).toBe(200);
  });

  it('should render PDF to canvas with dpi=72 and viewport.origin=center', async () => {
    const pdfFilePath = 'test.pdf';
    const dpi = 72;
    const targetViewport: RenderViewport = {
      width: 100,
      height: 100,
      scale: 1,
      left: 1,
      top: 2,
      origin: 'center',
      xOrientation: 'left-to-right',
      yOrientation: 'bottom-to-top',
    };
    const pageNumber = 1;

    const canvas = await pdfRenderer.renderPdfToCanvas(pdfFilePath, dpi, targetViewport, pageNumber);

    expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 1 });
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 1, offsetX: -101, offsetY: -48 });
    expect(canvas.width).toBe(targetViewport.width);
    expect(canvas.height).toBe(targetViewport.height);
  });

  it('should render PDF to canvas with dpi=72 and viewport.origin=bottom-left', async () => {
    const pdfFilePath = 'test.pdf';
    const dpi = 72;
    const targetViewport: RenderViewport = {
      width: 100,
      height: 100,
      scale: 1,
      left: 1,
      top: 2,
      origin: 'bottom-left',
      xOrientation: 'left-to-right',
      yOrientation: 'bottom-to-top',
    };

    const canvas = await pdfRenderer.renderPdfToCanvas(pdfFilePath, dpi, targetViewport);

    expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 1 });
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 1, offsetX: -1, offsetY: -98 });
    expect(canvas.width).toBe(targetViewport.width);
    expect(canvas.height).toBe(targetViewport.height);
  });

  it('should render PDF to canvas with dpi=150', async () => {
    const pdfFilePath = 'test.pdf';
    const dpi = 150;
    const targetViewport: RenderViewport = {
      width: 100,
      height: 100,
      scale: 3,
      left: 1,
      top: 2,
      origin: 'center',
      xOrientation: 'left-to-right',
      yOrientation: 'bottom-to-top',
    };

    const canvas = await pdfRenderer.renderPdfToCanvas(pdfFilePath, dpi, targetViewport);

    expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 6.25 });
    expect(pdfPageProxy.getViewport).toHaveBeenCalledWith({ scale: 6.25, offsetX: -626, offsetY: -310.5 });
    expect(canvas.width).toBe(targetViewport.width);
    expect(canvas.height).toBe(targetViewport.height);
  });

  describe('viewportToPageOffset', () => {
    it('should transform viewport to page offset for xOrientation="left-to-right"', () => {
      const targetViewport: RenderViewport = {
        width: 100,
        height: 100,
        scale: 1,
        left: 1,
        top: 2,
        origin: 'center',
        xOrientation: 'left-to-right',
        yOrientation: 'bottom-to-top',
      };
      const pageSize = { width: 200, height: 200 };

      const offset = pdfRenderer['viewportToPageOffset'](targetViewport, pageSize);

      expect(offset).toEqual({ x: -101, y: -98 });
    });

    it('should transform viewport to page offset for xOrientation="right-to-left"', () => {
      const targetViewport: RenderViewport = {
        width: 100,
        height: 100,
        scale: 1,
        left: 1,
        top: 2,
        origin: 'center',
        xOrientation: 'right-to-left',
        yOrientation: 'bottom-to-top',
      };
      const pageSize = { width: 200, height: 200 };

      const offset = pdfRenderer['viewportToPageOffset'](targetViewport, pageSize);

      expect(offset).toEqual({ x: -99, y: -98 });
    });
  });
});
