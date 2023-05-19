import { Injectable } from '@angular/core';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { map, take } from 'rxjs/operators';

export const libs = {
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
    private drawingsFacade: DrawingsFacade,
    private exportProcessor: ExportProcessor
  ) {}

  async exportDrawings(drawingIds: string[], estimateName: string) {
    try {
      if (drawingIds.length === 1) {
        return this.exportDrawing(drawingIds[0]);
      }

      const zip = new libs.JSZip();

      const pExportedDrawings = drawingIds.map((did) => this.exportDrawing(did, zip));
      await Promise.all(pExportedDrawings);

      const content = await zip.generateAsync({ type: 'blob' });
      libs.saveAs(content, `${estimateName}.zip`);
    } finally {
      window.alert = this.WINDOW_ALERT;
    }
  }

  async exportDrawingWithAnnotations(drawingId: string, annotations: AnnotationGroup[]) {
    const drawing = await this.getDrawing(drawingId);
    await this.processFile(drawing, annotations, undefined);
  }

  private async exportDrawing(drawingId: string, zipFile: JSZip = undefined) {
    const { drawing, annotations } = await this.getDrawingWithAnnotations(drawingId);
    await this.processFile(drawing, annotations, zipFile);
  }

  exportOverlay(overlay: DrawingOverlay): Promise<void> {
    return this.processOverlay(overlay);
  }

  exportMultipleOverlays(overlays: DrawingOverlay[]): Promise<void> {
    return this.processMultipleOverlays(overlays);
  }

  private async processFile(drawing: Drawing, annotations: AnnotationGroup[], zipFile: JSZip) {
    const canvas = await this.exportProcessor.createCanvasForExport(drawing, annotations);
    const doc = this.exportCanvasToPdfAndDispose(canvas);
    this.saveOrZipDoc(doc, `${drawing.name}.pdf`, zipFile);
  }

  private async processOverlay(overlay: DrawingOverlay) {
    const canvas = await this.exportProcessor.createCanvasForOverlayExport(overlay);
    const doc = this.exportCanvasToPdfAndDispose(canvas);
    this.saveOrZipDoc(doc, `${overlay.name}.pdf`, undefined);
  }

  private async processMultipleOverlays(overlays: DrawingOverlay[]) {
    const zipFile = new JSZip();
    for (let overlay of overlays) {
      const canvas = await this.exportProcessor.createCanvasForOverlayExport(overlay);
      const doc = this.exportCanvasToPdfAndDispose(canvas);
      this.saveOrZipDoc(doc, `${overlay.name}.pdf`, zipFile);
    }
    zipFile.generateAsync({ type: 'blob' }).then((content) => {
      saveAs(content, 'DrawingOverlays.zip');
    });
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
    if (zipFile) {
      /* This is required because if window.alert is available, then if the call output() method results in an error,
         the error is displayed in an window.alert() which blocks the UI
       */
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
      }
    } else {
      doc.save(fileName);
    }
  }

  private getDrawing(drawingId: string) {
    const drawings$ = this.drawingsFacade.allDrawings$.pipe(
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
