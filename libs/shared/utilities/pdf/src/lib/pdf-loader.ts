import { Injectable } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentLoadingTask, PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

export const libs = {
  pdfjsLib,
};
@Injectable({
  providedIn: 'root',
})
export class PdfLoader {
  static readonly FIRST_PAGE_NUMBER = 1;
  static readonly DEFAULT_PDF_DPI = 72;
  private readonly cachedPdf = {
    url: '',
    documentLoadingTask: null as PDFDocumentLoadingTask,
    pageNumber: -1,
    pagePromise: Promise.resolve(null) as Promise<PDFPageProxy>,
  };

  /** Is false if the current browser does not support the APIs required to load PDFs, true otherwise. */
  private readonly _isSupported = this.canLoadPdfFileOnCanvas();

  // convert isSupported to property to be mockable in tests
  get isSupported(): boolean {
    return this._isSupported;
  }

  private getPdfjsLib() {
    libs.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.mjs';
    return libs.pdfjsLib;
  }

  private getPdfDocumentLoadingTask(url: string): PDFDocumentLoadingTask {
    this.cachedPdf.documentLoadingTask?.destroy();

    const pdfjsLib = this.getPdfjsLib();
    const documentLoadingTask = pdfjsLib.getDocument(url);
    return documentLoadingTask;
  }

  private getPdfDoc(url: string): Promise<PDFDocumentProxy> {
    if (this.cachedPdf.url === url) {
      return this.cachedPdf.documentLoadingTask.promise;
    }

    const documentLoadingTask = this.getPdfDocumentLoadingTask(url);

    this.cachedPdf.url = url;
    this.cachedPdf.documentLoadingTask = documentLoadingTask;

    return this.cachedPdf.documentLoadingTask.promise;
  }

  private getPdfPage(url: string, pageNumber: number): Promise<PDFPageProxy> {
    if (this.cachedPdf.url === url && this.cachedPdf.pageNumber === pageNumber) {
      return this.cachedPdf.pagePromise;
    }

    const documentLoadingTask = this.getPdfDocumentLoadingTask(url);
    const pagePromise = documentLoadingTask.promise.then((document) => document.getPage(pageNumber));

    this.cachedPdf.url = url;
    this.cachedPdf.documentLoadingTask = documentLoadingTask;
    this.cachedPdf.pageNumber = pageNumber;
    this.cachedPdf.pagePromise = pagePromise;

    return pagePromise;
  }

  async loadPdfDoc<T>(pdfFilePath: string, callback: (page: PDFDocumentProxy) => T | Promise<T>) {
    try {
      const doc = await this.getPdfDoc(pdfFilePath);
      return await callback(doc);
    } catch (err) {
      this.handlePdfLoadingError(err);
    }
  }

  async loadPdfPage<T>(pdfFilePath: string, pageNumber: number, callback: (page: PDFPageProxy) => T | Promise<T>) {
    try {
      const page: PDFPageProxy = await this.getPdfPage(pdfFilePath, pageNumber);
      return await callback(page);
    } catch (err) {
      this.handlePdfLoadingError(err);
    }
  }

  private handlePdfLoadingError(err: any) {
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

  private canLoadPdfFileOnCanvas(): boolean {
    const canvas = document.createElement('canvas');
    const canvasContext = canvas.getContext('2d');
    const result = Boolean(canvasContext.getTransform);

    // remove node from DOM
    canvas.remove();

    return result;
  }
}
