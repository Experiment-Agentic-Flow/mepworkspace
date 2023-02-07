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

  private async getPdfDocument(url: string) {
    if (this.cachedPdfPage.url === url) {
      return this.cachedPdfPage.document;
    }

    this.cachedPdfPage.document?.destroy();

    const pdfjsLib = this.getPdfjsLib();
    const documentPromise = pdfjsLib.getDocument(url).promise;
    return documentPromise;
  }

  private async getPdfPage(url: string, pageNumber: number) {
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

  public async loadPdf(pdfFilePath: string, pageNumber = PdfLoader.FIRST_PAGE_NUMBER) {
    const page = await this.getPdfPage(pdfFilePath, pageNumber);

    const MAX_ZOOM_LEVEL = 5; // 5 is max zoom level;
    // TODO: higher zoom levels may result in images too large to be displayed on the canvas

    const DEFAULT_PDF_DPI = 72; // https://mozilla.github.io/pdf.js/examples/#:~:text=size%20in%20pixels%28-,72DPI,-%29%20and%20initial%20rotation
    const DPI_SCALE = Config.PNG_IMAGE_DPI / DEFAULT_PDF_DPI; // attempting to use same DPI as PNG conversions

    const viewport = page.getViewport({ scale: MAX_ZOOM_LEVEL });
    // TODO: we may wish to have a lower resolution (scale) image that displays better when zoomed out

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const canvasContext = canvas.getContext('2d');
    canvasContext.imageSmoothingEnabled = true;

    viewport.width /= 2;
    viewport.height /= 2;
    const renderContext = {
      canvasContext,
      viewport,
    };
    await page.render(renderContext).promise;

    const image = new fabric.Image(canvas as any);
    const fabricImageScale = (1 / MAX_ZOOM_LEVEL) * DPI_SCALE;
    image.scale(fabricImageScale); // TODO: AutoCount coords calculations are affected by this!

    return image;
  }
}
