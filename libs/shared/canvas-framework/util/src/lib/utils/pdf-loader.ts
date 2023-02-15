import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import Config from '../config/config';

export const libs = {
  pdfjsLib,
};

@Injectable({
  providedIn: 'root',
})
export class PdfLoader {
  static readonly FIRST_PAGE_NUMBER = 1;

  private readonly cachedPdfPage = {
    url: '',
    document: null as PDFDocumentProxy,
    pageNumber: -1,
    pagePromise: Promise.resolve(null) as Promise<PDFPageProxy>,
  };

  private getPdfjsLib() {
    libs.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.js';
    return libs.pdfjsLib;
  }

  private async getPdfDocument(url: string): Promise<PDFDocumentProxy> {
    if (this.cachedPdfPage.url === url) {
      return this.cachedPdfPage.document;
    }

    this.cachedPdfPage.document?.destroy();

    const pdfjsLib = this.getPdfjsLib();
    const documentPromise = pdfjsLib.getDocument(url).promise;
    return documentPromise;
  }

  private async getPdfPage(url: string, pageNumber: number): Promise<PDFPageProxy> {
    if (this.cachedPdfPage.url === url && this.cachedPdfPage.pageNumber === pageNumber) {
      return this.cachedPdfPage.pagePromise;
    }

    const document = await this.getPdfDocument(url);
    const page = document.getPage(pageNumber);

    this.cachedPdfPage.url = url;
    this.cachedPdfPage.document = document;
    this.cachedPdfPage.pageNumber = pageNumber;
    this.cachedPdfPage.pagePromise = page;

    return page;
  }
  public async loadPdf(pdfFilePath: string, pageNumber = PdfLoader.FIRST_PAGE_NUMBER): Promise<fabric.Image> {
    const page: PDFPageProxy = await this.getPdfPage(pdfFilePath, pageNumber);

    // we create a image from PDf file with MAX zoom
    // the image will be resize below in code (var fabricImageScale and image.scale(fabricImageScale);)
    const viewport = page.getViewport({ scale: Config.MAX_ZOOM_LEVEL });

    // TODO: higher zoom levels may result in images too large to be displayed on the canvas
    // TODO: we may wish to have a lower resolution (scale) image that displays better when zoomed out

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const canvasContext = canvas.getContext('2d');
    canvasContext.imageSmoothingEnabled = true;

    const renderContext = {
      canvasContext,
      viewport,
    };
    await page.render(renderContext).promise;

    const image = new fabric.Image(canvas as any);

    // attempting to use same DPI as PNG conversions - Config.DRAWING_DPI is set before call "loadPdf" from CanvasManager
    // we MUST set the size of image depending on Config.DRAWING_DPI so annotations have the correct position
    const DPI_SCALE = Config.DRAWING_DPI / Config.DEFAULT_PDF_DPI;

    // we created a image MAX_ZOOM_LEVEL larger (see: page.getViewport({ scale: Config.MAX_ZOOM_LEVEL });)
    // to have a unitary size we must divide it with MAX_ZOOM_LEVEL
    const fabricImageScale = (1 / Config.MAX_ZOOM_LEVEL) * DPI_SCALE;
    image.scale(fabricImageScale);

    return image;
  }
}
