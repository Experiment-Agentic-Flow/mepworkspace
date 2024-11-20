import { Injectable } from '@angular/core';
import { PDFPageProxy, RenderTask } from 'pdfjs-dist';
import { GetViewportParameters, RenderParameters } from 'pdfjs-dist/types/src/display/api';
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
  private _renderTask: RenderTask;

  constructor(private pdfLoader: PdfLoader) {}

  renderPdfToCanvas(
    pdfFilePath: string,
    dpi: number,
    targetViewport: RenderViewport = undefined,
    pageNumber = PdfLoader.FIRST_PAGE_NUMBER
  ): Promise<HTMLCanvasElement> {
    this._renderTask?.cancel();

    return this.pdfLoader.loadPdfPage(pdfFilePath, pageNumber, async (page: PDFPageProxy) => {
      const DPI_SCALE = dpi / PdfLoader.DEFAULT_PDF_DPI;
      const scale = targetViewport ? targetViewport.scale * DPI_SCALE : DPI_SCALE;

      let viewport = page.getViewport({ scale });
      if (targetViewport) {
        const offset = this.viewportToPageOffset(targetViewport, { width: viewport.width, height: viewport.height });
        viewport = page.getViewport({ scale, offsetX: offset.x, offsetY: offset.y });
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetViewport ? targetViewport.width : viewport.width;
      canvas.height = targetViewport ? targetViewport.height : viewport.height;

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
}
