import { Injectable } from '@angular/core';
import { PDFPageProxy, RenderTask } from 'pdfjs-dist';
import { RenderParameters } from 'pdfjs-dist/types/src/display/api';
import Config from '../config/config';
import { PdfLoader } from './pdf-loader';

export interface RenderViewport {
  scale: number;
  /** X coord of the top-left corner of the viewport. */
  left: number;
  /** Y coord of the top-left corner of the viewport. */
  top: number;
  width: number;
  height: number;
  origin: 'center' | 'bottom-left';
  xOrientation: 'right-to-left' | 'left-to-right';
  yOrientation: 'bottom-to-top';
}

@Injectable({
  providedIn: 'root',
})
export class PdfRenderer {
  private readonly MAX_ZOOM_DIMENSION = { height: 10800, width: 15266 };
  private _renderTask: RenderTask;

  constructor(private pdfLoader: PdfLoader) {}

  async renderPdfV2(
    pdfFilePath: string,
    dpi: number,
    targetViewport: RenderViewport,
    pageNumber = PdfLoader.FIRST_PAGE_NUMBER
  ): Promise<fabric.Image> {
    this._renderTask?.cancel();

    const canvas = await this.renderPdfToCanvasV2(pdfFilePath, dpi, targetViewport, pageNumber);

    const image = new fabric.Image(canvas);

    const fabricImageScale = 1 / targetViewport.scale;
    image.scale(fabricImageScale);

    return image;
  }

  renderPdfToCanvasV2(
    pdfFilePath: string,
    dpi: number,
    targetViewport: RenderViewport,
    pageNumber = PdfLoader.FIRST_PAGE_NUMBER
  ): Promise<HTMLCanvasElement> {
    this._renderTask?.cancel();

    return this.pdfLoader.loadPdfPage(pdfFilePath, pageNumber, async (page) => {
      const DPI_SCALE = dpi / PdfLoader.DEFAULT_PDF_DPI;
      const scale = targetViewport.scale * DPI_SCALE;

      const { width, height } = page.getViewport({ scale });

      const offset = this.viewportToPageOffset(targetViewport, { width, height });
      const viewport = page.getViewport({ scale, offsetX: offset.x, offsetY: offset.y });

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

      return canvas;
    });
  }

  /**
   * Transforms given viewport coords to page offset in PDF page rendering coords:
   * * origin: top left
   * * x orientation: right to left
   * * y orientation: bottom to top
   */
  private viewportToPageOffset(
    viewport: RenderViewport,
    pageSize: { width: number; height: number }
  ): { x: number; y: number } {
    const xOrientationSign = viewport.xOrientation === 'right-to-left' ? 1 : -1;

    switch (viewport.origin) {
      case 'bottom-left': {
        // left, no transformation needed
        const x = viewport.left * xOrientationSign;

        // bottom to top
        const y = -pageSize.height + viewport.top;

        return { x, y };
      }

      case 'center':
      default: {
        // center to left
        const x = -pageSize.width / 2 + viewport.left * xOrientationSign;

        // center to top
        const y = -pageSize.height / 2 + viewport.top;

        return { x, y };
      }
    }
  }

  renderPdfV1(pdfFilePath: string, dpi: number, pageNumber = PdfLoader.FIRST_PAGE_NUMBER): Promise<fabric.Image> {
    this._renderTask?.cancel();

    return this.pdfLoader.loadPdfPage(pdfFilePath, pageNumber, async (page) => {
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

      const image = new fabric.Image(canvas);

      // we MUST set the size of image depending on DPI so annotations have the correct position
      const DPI_SCALE = dpi / PdfLoader.DEFAULT_PDF_DPI;

      // we created a image zoom_Level larger (see: page.getViewport({ scale: zoom_Level });)
      // to have a unitary size we must divide it with MAX_ZOOM_LEVEL
      const fabricImageScale = (1 / zoom_Level) * DPI_SCALE;
      image.scale(fabricImageScale);

      return image;
    });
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
