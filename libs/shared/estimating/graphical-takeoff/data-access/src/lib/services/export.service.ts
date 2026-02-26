import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay, PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ExportDrawingOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ExportProcessor } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DownloadUtils } from '@hcworkspace/shared/utilities/download';
import { PdfAnnotator, PdfLoader, PdfUtils } from '@hcworkspace/shared/utilities/pdf';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { map, take } from 'rxjs/operators';

export const lib = {
  JSZip,
  jsPDF,
  saveAs,
};

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  readonly WINDOW_ALERT = window.alert;

  constructor(
    private annotationsService: AnnotationsService,
    private downloadUtils: DownloadUtils,
    private drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private exportProcessor: ExportProcessor,
    private pdfAnnotator: PdfAnnotator,
    private pdfLoader: PdfLoader,
    private pdfUtils: PdfUtils
  ) {}

  async exportDrawings(drawingIds: string[], options: ExportDrawingOptions) {
    if (drawingIds.length === 1) {
      const file = await this.exportDrawing(drawingIds[0], options);
      this.downloadUtils.downloadFile(file);
    } else {
      const zip = new lib.JSZip();

      for (const drawingId of drawingIds) {
        const file = await this.exportDrawing(drawingId, options, zip);
        zip.file(file.name, file);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      lib.saveAs(content, `${this.estimatesApi.selectedEstimate().name}.zip`);
    }
  }

  async exportDrawingsAsFiles(drawingIds: string[], options: ExportDrawingOptions): Promise<File[]> {
    const files: File[] = [];

    for (const drawingId of drawingIds) {
      const file = await this.exportDrawing(drawingId, options);
      files.push(file);
    }
    return files;
  }

  async exportDrawingWithAnnotations(drawingId: string, annotations: AnnotationGroup[]) {
    const drawing = await this.getDrawing(drawingId);

    const file = await this.exportFromPdfOrPng(drawing, annotations, {});
    this.downloadUtils.downloadFile(file);
  }

  private async exportDrawing(drawingId: string, options: ExportDrawingOptions, zipFile: JSZip = undefined) {
    const { drawing, annotations } = await this.getDrawingWithAnnotations(drawingId);

    return await this.exportFromPdfOrPng(drawing, annotations, options, zipFile);
  }

  private async exportFromPdfOrPng(
    drawing: Drawing,
    annotations: AnnotationGroup[],
    options: ExportDrawingOptions,
    zipFile: JSZip = undefined
  ) {
    if (this.supportExportPdfVersion(drawing)) {
      try {
        return await this.exportFromPdf(drawing, annotations, options, zipFile);
      } catch {
        return await this.exportFromPng(drawing, annotations, options, zipFile);
      }
    } else {
      return await this.exportFromPng(drawing, annotations, options, zipFile);
    }
  }

  private supportExportPdfVersion(drawing: Drawing) {
    return drawing.pdfPath && !drawing.rotation && !drawing.transformMatrix && this.pdfLoader.isSupported;
  }

  // added this as a single point to handle zero or more overlays with a more standard name
  async exportOverlays(overlays: DrawingOverlay[]): Promise<void> {
    if (overlays.length === 1) await this.exportOverlay(overlays[0]);
    else await this.exportMultipleOverlays(overlays);
  }

  async exportOverlay(overlay: DrawingOverlay): Promise<void> {
    await this.processOverlay(overlay);
  }

  async exportMultipleOverlays(overlays: DrawingOverlay[]): Promise<void> {
    const zipFile = new lib.JSZip();
    for (let overlay of overlays) {
      await this.processOverlay(overlay, zipFile);
    }
    zipFile.generateAsync({ type: 'blob' }).then((content) => {
      lib.saveAs(content, 'DrawingOverlays.zip');
    });
  }

  private async exportFromPdf(
    drawing: Drawing,
    annotations: AnnotationGroup[],
    options: ExportDrawingOptions,
    zipFile: JSZip
  ) {
    const dimensions = await this.pdfUtils.getDimensions(drawing.pdfPath, PNG_CONVERSION_DPI);
    const image = await this.exportProcessor.getAnnotationsImage(drawing, annotations, dimensions, options);
    const blob = await this.pdfAnnotator.annotatePdf(drawing.pdfPath, image);

    return new File([blob], `${this.getExportFileName(drawing)}.pdf`, { type: blob.type });
  }

  private getExportFileName(drawing: Drawing) {
    if (drawing.numberText) {
      return `${drawing.numberText} - ${drawing.name}`;
    }

    return `${drawing.name}`;
  }

  private async exportFromPng(
    drawing: Drawing,
    annotations: AnnotationGroup[],
    options: ExportDrawingOptions,
    zipFile: JSZip
  ) {
    const canvas = await this.exportProcessor.createCanvasForExport(drawing, annotations, options);
    const doc = this.exportCanvasToPdfAndDispose(canvas);
    const blob = doc.output('blob');
    return new File([blob], `${this.getExportFileName(drawing)}.pdf`, { type: 'application/pdf' });
  }

  private async processOverlay(overlay: DrawingOverlay, zipFile: JSZip = undefined) {
    const canvas = await this.exportProcessor.createCanvasForOverlayExport(overlay);
    const doc = this.exportCanvasToPdfAndDispose(canvas);
    this.saveOrZipDoc(doc, `${overlay.name}.pdf`, zipFile);
  }

  private exportCanvasToPdfAndDispose(canvas: fabric.Canvas) {
    let doc: jsPDF;
    try {
      doc = this.exportProcessor.exportCanvasToPdf(canvas);
    } finally {
      canvas.dispose();
    }
    return doc;
  }

  private saveOrZipDoc(doc: jsPDF, fileName: string, zipFile: JSZip) {
    if (!zipFile) {
      doc.save(fileName);
      return;
    }

    // This is required because if window.alert is available, then if the call output() method results in an error,
    // the error is displayed in an window.alert() which blocks the UI
    window.alert = undefined;
    try {
      const fileOutput = doc.output('blob');
      if (fileOutput) {
        zipFile.file(fileName, fileOutput);
      } else {
        throw 'missing blob output';
      }
    } catch {
      doc.save(fileName);
    } finally {
      window.alert = this.WINDOW_ALERT;
    }
  }

  private downloadOrZipBlob(blob: Blob, fileName: string, zipFile: JSZip) {
    if (!zipFile) {
      this.downloadUtils.downloadBlob(blob, fileName);
      return;
    }

    try {
      zipFile.file(fileName, blob);
    } catch {
      this.downloadUtils.downloadBlob(blob, fileName);
    }
  }

  private getDrawing(drawingId: string) {
    const drawings$ = this.drawingsFacade.allActiveAndInactiveDrawings$.pipe(
      take(1),
      map((drawings) => drawings.find((d) => d.id === drawingId) || null)
    );
    return drawings$.toPromise();
  }

  private getAnnotations(drawingId: string) {
    const annotationGroups$ = this.annotationsService.loadAnnotationsForDrawing(drawingId).pipe(take(1));
    return annotationGroups$.toPromise();
  }

  private async getDrawingWithAnnotations(
    drawingId: string
  ): Promise<{ drawing: Drawing; annotations: AnnotationGroup[] }> {
    const pDrawing = this.getDrawing(drawingId);
    const pAnnotationGroups = this.getAnnotations(drawingId);

    return {
      drawing: await pDrawing,
      annotations: await pAnnotationGroups,
    };
  }
}
