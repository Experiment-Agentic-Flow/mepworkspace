import { Injectable } from '@angular/core';
import { PdfLoader } from './pdf-loader';

@Injectable({
  providedIn: 'root',
})
export class PdfUtils {
  constructor(private pdfLoader: PdfLoader) {}

  getDimensions(pdfPath: string, dpi: number): Promise<{ width: number; height: number }> {
    return this.pdfLoader.loadPdfDoc(pdfPath, async (doc) => {
      const page = await doc.getPage(PdfLoader.FIRST_PAGE_NUMBER);

      const { width, height } = page.getViewport({ scale: dpi / PdfLoader.DEFAULT_PDF_DPI });
      return { width, height };
    });
  }
}
