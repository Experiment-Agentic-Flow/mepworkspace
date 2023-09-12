import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentLoadingTask, PDFPageProxy, RenderTask } from 'pdfjs-dist';
import { RenderParameters } from 'pdfjs-dist/types/src/display/api';
import Config from '../config/config';

export const libs = {
  pdfjsLib,
};

export interface RenderViewport {
  scale: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

@Injectable({
  providedIn: 'root',
})
export class PdfLoader {
  static readonly FIRST_PAGE_NUMBER = 1;
  private readonly MAX_ZOOM_DIMENSION = { height: 10800, width: 15266 };
  private readonly DEFAULT_PDF_DPI = 72;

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

  private _renderTask: RenderTask;

  public loadPdfV2(
    pdfFilePath: string,
    dpi: number,
    targetViewport: RenderViewport,
    pageNumber = PdfLoader.FIRST_PAGE_NUMBER
  ): Promise<fabric.Image> {
    return this.withPdfPage(pdfFilePath, pageNumber, async (page) => {
      const DPI_SCALE = dpi / this.DEFAULT_PDF_DPI;
      const scale = targetViewport.scale * DPI_SCALE;

      const { width, height } = page.getViewport({ scale });

      const legacyOffsetX = Config.DEFAULT_CENTER_LEFT * targetViewport.scale; // TODO: calculating legacy offset can be moved outside this method, it's not the responsibility of the pdf loader
      const offsetXFromCenterToTopLeft = -width / 2 + legacyOffsetX;
      const offsetX = offsetXFromCenterToTopLeft + targetViewport.x;

      const legacyOffsetY = Config.DEFAULT_CENTER_TOP * targetViewport.scale; // TODO: calculating legacy offset can be moved outside this method, it's not the responsibility of the pdf loader
      const offsetYFromCenterToTopLeft = -height / 2 + legacyOffsetY;
      const offsetY = offsetYFromCenterToTopLeft + targetViewport.y;

      const viewport = page.getViewport({ scale, offsetX, offsetY });

      const canvas = document.createElement('canvas');
      canvas.width = targetViewport.width;
      canvas.height = targetViewport.height;

      const canvasContext = canvas.getContext('2d');
      canvasContext.imageSmoothingEnabled = true;

      const renderContext: RenderParameters = {
        canvasContext,
        viewport,
      };
      this._renderTask = page.render(renderContext);
      await this._renderTask.promise;

      const image = new fabric.Image(canvas as any);

      const fabricImageScale = 1 / targetViewport.scale;
      image.scale(fabricImageScale);

      return image;
    });
  }

  public loadPdfV1(pdfFilePath: string, dpi: number, pageNumber = PdfLoader.FIRST_PAGE_NUMBER): Promise<fabric.Image> {
    return this.withPdfPage(pdfFilePath, pageNumber, async (page) => {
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
      this._renderTask = page.render(renderContext);
      await this._renderTask.promise;

      const image = new fabric.Image(canvas as any);

      // we MUST set the size of image depending on DPI so annotations have the correct position
      const DPI_SCALE = dpi / this.DEFAULT_PDF_DPI;

      // we created a image zoom_Level larger (see: page.getViewport({ scale: zoom_Level });)
      // to have a unitary size we must divide it with MAX_ZOOM_LEVEL
      const fabricImageScale = (1 / zoom_Level) * DPI_SCALE;
      image.scale(fabricImageScale);

      return image;
    });
  }

  private async withPdfPage<T>(
    pdfFilePath: string,
    pageNumber: number,
    callback: (page: PDFPageProxy) => T | Promise<T>
  ) {
    try {
      this._renderTask?.cancel();
      const page: PDFPageProxy = await this.getPdfPage(pdfFilePath, pageNumber);
      return await callback(page);
    } catch (err) {
      if (
        typeof err?.message === 'string' &&
        ['Worker was destroyed', 'Rendering cancelled'].some((allowedMessage) => err.message.startsWith(allowedMessage))
      ) {
        console.log('Load PDF cancelled.');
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
