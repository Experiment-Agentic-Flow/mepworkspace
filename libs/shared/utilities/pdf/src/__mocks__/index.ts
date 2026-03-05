export class PdfAnnotator {
  annotatePdf() {}
}

export class PdfLoader {
  static readonly FIRST_PAGE_NUMBER = 1;
  static readonly DEFAULT_PDF_DPI = 72;

  get isSupported(): boolean {
    return false;
  }

  loadPdfDoc() {}

  loadPdfPage() {}
}

export class PdfRenderer {
  renderPdfToCanvas() {}
}

export class PdfUtils {
  getDimensions() {}
}
