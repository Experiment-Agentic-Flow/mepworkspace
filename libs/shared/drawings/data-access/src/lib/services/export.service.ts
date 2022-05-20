import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { combineLatest, forkJoin, from, Observable, throwError } from 'rxjs';
import { catchError, map, switchMap, take } from 'rxjs/operators';
import { DrawingsFacade } from '../+state/drawings.facade';
import { ExportProcessor } from '@hcworkspace/shared/canvas-framework/feature';
import { StateService } from '../application-services/state.service';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import jsPDF from 'jspdf';

export const libs = {
  JSZip,
  jsPDF,
  saveAs,
}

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

  exportDrawings(drawingIds: string[], estimateName: string = undefined): Observable<any> {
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

  private exportDrawing(drawingId: string, zipFile: JSZip = undefined): Observable<any> {
    return this.getDrawingWithAnnotations(drawingId).pipe(
        switchMap(({ drawing, annotations }) => {
          return from(
              (async () => {
                const canvas = await this.exportProcessor.createCanvasForExport(drawing, annotations);
                try {
                  const doc = await this.exportProcessor.exportCanvasToSvgPdf(canvas);
                  this.saveOrZipDoc(doc, `${drawing.name}.pdf`, zipFile);
                } catch (error) {
                  console.error('Conversion from SVG to PDF failed.', error);
                  console.info('Trying again with PNG instead.');
                  const doc = this.exportProcessor.exportCanvasToPngPdf(canvas);
                  this.saveOrZipDoc(doc, `${drawing.name}.pdf`, zipFile);
                }
              })()
          );
        })
    );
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

  private getDrawingWithAnnotations(
      drawingId: string
  ): Observable<{ drawing: Drawing; annotations: AnnotationGroup[] }> {
    const selectedDrawing$ = this.drawingsFacade.allDrawings$.pipe(
      take(1),
      map((drawings) => drawings.find((d) => d.id === drawingId) || null)
    );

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