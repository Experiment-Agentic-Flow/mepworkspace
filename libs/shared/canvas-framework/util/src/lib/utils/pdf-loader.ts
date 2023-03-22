import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import Config from '../config/config';

export const libs = {
  pdfjsLib,
};

@Injectable({
  providedIn: 'root',
})
export class PdfLoader {
  static readonly FIRST_PAGE_NUMBER = 1;
  private readonly MAX_ZOOM_DIMENSION = { height: 10800, width: 15266 };

  private readonly cachedPdfPage = {
    url: '',
    documentLoadingTask: null as PDFDocumentLoadingTask,
    pageNumber: -1,
    pagePromise: Promise.resolve(null) as Promise<PDFPageProxy>,
  };

  private getPdfjsLib() {
    libs.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.js';
    return libs.pdfjsLib;
  }

  private getPdfDocumentLoadingTask(url: string): PDFDocumentLoadingTask {
    if (this.cachedPdfPage.url === url) {
      return this.cachedPdfPage.documentLoadingTask;
    }

    this.cachedPdfPage.documentLoadingTask?.destroy();

    const pdfjsLib = this.getPdfjsLib();
    const documentLoadingTask = pdfjsLib.getDocument(url);
    return documentLoadingTask;
  }

  private getPdfPage(url: string, pageNumber: number): Promise<PDFPageProxy> {
    if (this.cachedPdfPage.url === url && this.cachedPdfPage.pageNumber === pageNumber) {
      return this.cachedPdfPage.pagePromise;
    }

    const documentLoadingTask = this.getPdfDocumentLoadingTask(url);
    const pagePromise = documentLoadingTask.promise.then((document) => document.getPage(pageNumber));

    this.cachedPdfPage.url = url;
    this.cachedPdfPage.documentLoadingTask = documentLoadingTask;
    this.cachedPdfPage.pageNumber = pageNumber;
    this.cachedPdfPage.pagePromise = pagePromise;

    return pagePromise;
  }

  public async loadPdf(pdfFilePath: string, pageNumber = PdfLoader.FIRST_PAGE_NUMBER): Promise<fabric.Image> {
    try {
      const page: PDFPageProxy = await this.getPdfPage(pdfFilePath, pageNumber);

      let zoom_Level = this.getMaxZoomLevel(page);
      // we create a image from PDf file with MAX zoom
      // the image will be resize below in code (var fabricImageScale and image.scale(fabricImageScale);)
      const viewport = page.getViewport({ scale: zoom_Level });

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

      // we created a image zoom_Level larger (see: page.getViewport({ scale: zoom_Level });)
      // to have a unitary size we must divide it with MAX_ZOOM_LEVEL
      const fabricImageScale = (1 / zoom_Level) * DPI_SCALE;
      image.scale(fabricImageScale);

      return image;
    } catch (err) {
      if (err?.message === "Worker was destroyed") {
        console.log('Load PDF cancelled (PDF.js worker was destroyed).');
        return undefined;
      } else {
        throw err;
      }
    }
  }

  private getMaxZoomLevel(page: PDFPageProxy) {
    let zoom_Level = Config.MAX_ZOOM_LEVEL;

    let viewport = page.getViewport({ scale: zoom_Level });

    let height_Zoom_Level = zoom_Level;
    let width_Zoom_Level = zoom_Level;

    // calculates the new zoom, inversely proportional to dimensions
    if (viewport.height * viewport.width > this.MAX_ZOOM_DIMENSION.height * this.MAX_ZOOM_DIMENSION.width) {
      let height = viewport.height;
      let width = viewport.width;

      if (height > width) {
        height = viewport.width;
        width = viewport.height;
      }

      // MAX_ZOOM_DIMENSION.height ( 10800 )  ------- zoom_Level ( 5 )
      // viewport.height          ( actual ) -------  x
      // ---------------------------------------------------------------------
      //                                 MAX_ZOOM_DIMENSION.height * zoom_Level
      // => (inversely proportional) x = ---------------------------------------
      //                                          viewport.height
      height_Zoom_Level = (this.MAX_ZOOM_DIMENSION.height * zoom_Level) / height;
      width_Zoom_Level = (this.MAX_ZOOM_DIMENSION.width * zoom_Level) / width;
    }

    zoom_Level = Math.min(height_Zoom_Level, width_Zoom_Level);

    return zoom_Level;
  }
}
