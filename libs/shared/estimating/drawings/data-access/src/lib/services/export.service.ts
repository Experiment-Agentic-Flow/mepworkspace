import { Injectable } from '@angular/core';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { Observable, combineLatest, forkJoin, from, throwError } from 'rxjs';
import { catchError, map, switchMap, take } from 'rxjs/operators';
import { DrawingsFacade } from '../+state/drawings.facade';
import { StateService } from '../application-services/state.service';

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
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService,
    private exportProcessor: ExportProcessor
  ) {}

  exportDrawings(drawingIds: string[], estimateName: string): Observable<any> {
    if (drawingIds.length > 1) {
      const zip = new libs.JSZip();
      const exportedDrawings$: Observable<any>[] = [];
      drawingIds.forEach((drawingId) => {
        exportedDrawings$.push(this.exportDrawing(drawingId, zip));
      });

      return forkJoin(exportedDrawings$).pipe(
        catchError((e) => {
          return throwError(e);
        }),
        switchMap((_) => {
          return from(zip.generateAsync({ type: 'blob' })).pipe(
            map((content) => {
              libs.saveAs(content, `${estimateName}.zip`);
              window.alert = this.WINDOW_ALERT;
            })
          );
        })
      );
    }
    return this.exportDrawing(drawingIds[0]);
  }

  exportDrawingWithAnnotations(drawingId: string, annotations: AnnotationGroup[]) {
    return this.getDrawing(drawingId).pipe(
      switchMap((drawing) => {
        return from(
          (async () => {
            await this.processFile(drawing, annotations, undefined);
          })()
        );
      })
    );
  }

  private exportDrawing(drawingId: string, zipFile: JSZip = undefined) {
    return this.getDrawingWithAnnotations(drawingId).pipe(
      switchMap(({ drawing, annotations }) => {
        return from(
          (async () => {
            await this.processFile(drawing, annotations, zipFile);
          })()
        );
      })
    );
  }

  exportOverlay(overlay: DrawingOverlay) {
    return from(
      (async () => {
        await this.processOverlay(overlay);
      })()
    );
  }

  exportMultipleOverlays(overlays: DrawingOverlay[]) {
    return from(
      (async () => {
        await this.processMultipleOverlays(overlays);
      })()
    );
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
    for(let overlay of overlays) {
      const canvas = await this.exportProcessor.createCanvasForOverlayExport(overlay);
      const doc = this.exportCanvasToPdfAndDispose(canvas);
      this.saveOrZipDoc(doc, `${overlay.name}.pdf`, zipFile);
    }
    zipFile.generateAsync({type:"blob"}).then((content) => {
      saveAs(content, "DrawingOverlays.zip");
    })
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
    return this.drawingsFacade.allDrawings$.pipe(
      take(1),
      map((drawings) => drawings.find((d) => d.id === drawingId) || null)
    );
  }

  private getDrawingWithAnnotations(
    drawingId: string
  ): Observable<{ drawing: Drawing; annotations: AnnotationGroup[] }> {
    const selectedDrawing$ = this.getDrawing(drawingId);

    const selectedDrawingAnnotations$ = this.stateService.loadAnnotationsForDrawing(drawingId).pipe(
      take(1),
      catchError((error) => {
        return throwError(error);
      })
    ) as Observable<AnnotationGroup[]>;

    return combineLatest([selectedDrawing$, selectedDrawingAnnotations$]).pipe(
      map(([drawing, annotations]) => ({ drawing, annotations }))
    );
  }
}
