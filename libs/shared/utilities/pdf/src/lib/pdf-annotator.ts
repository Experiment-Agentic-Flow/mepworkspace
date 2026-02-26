import { Injectable } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PDFDocumentProxy } from 'pdfjs-dist';
import { PdfLoader } from './pdf-loader';

@Injectable({
  providedIn: 'root',
})
export class PdfAnnotator {
  private static readonly ANNOTATION_TYPE_STAMP = 13;
  private static readonly ANNOTATION_EDITOR_PREFIX = 'pdfjs_internal_editor_';

  constructor(private pdfLoader: PdfLoader) {}

  annotatePdf(pdfPath: string, image: ImageBitmapSource): Promise<Blob> {
    return this.pdfLoader.loadPdfDoc(pdfPath, async (doc) => {
      const pageViewport = await doc.getPage(PdfLoader.FIRST_PAGE_NUMBER).then((page) => page.getViewport());

      const bitmap = await createImageBitmap(image);
      const bitmapAnnotation = {
        annotationType: PdfAnnotator.ANNOTATION_TYPE_STAMP,
        bitmap,
        bitmapId: 'bitmap-id',
        isSvg: false,
        pageIndex: 0,
        rect: pageViewport.viewBox, // the given image will stretch to fill the entire viewport
        rotation: pageViewport.rotation,
        structTreeParentId: null,
      };

      doc.annotationStorage.setValue(PdfAnnotator.ANNOTATION_EDITOR_PREFIX + 'bitmap-annotation-id', bitmapAnnotation);

      const pdfAsUint8Array = await doc.saveDocument();
      const safeUint8Array = new Uint8Array(pdfAsUint8Array);
      const blob = new Blob([safeUint8Array], { type: 'application/pdf' });
      return blob;
    });
  }
}
