import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { fabric } from 'fabric';
import { Guid } from 'guid-typescript';
import { jsPDF } from 'jspdf';
import { AnnotationObjectLoader } from 'libs/shared/annotations/util/src/lib/annotation-object.loader';
import Connection from 'libs/shared/canvas-framework/util/src/lib/core/connection';
import { from, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { svg2pdf } from 'svg2pdf.js';
import { DrawingsFacade } from '../+state/drawings.facade';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  private readonly OFFSET_TOP = 75;
  private readonly OFFSET_LEFT = 150;

  constructor(
    private canvasManager: CanvasManager,
    private connection: Connection,
    private annotationObjectLoader: AnnotationObjectLoader,
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService
  ) {}

  exportDrawings(drawingIds: string[]): Observable<jsPDF> {
    return from(
      new Promise<jsPDF>((resolve, reject) => {
        let drawings: Drawing[];
        this.drawingsFacade.allDrawings$.pipe(take(1)).subscribe((_drawings) => (drawings = _drawings));

        drawingIds.forEach((drawingId) => {
          this.stateService
            .loadAnnotationsForDrawing(drawingId)
            .pipe(take(1))
            .subscribe((annotationGroups: AnnotationGroup[]) => {
              const drawingInfo = drawings.find((x) => x.id === drawingId);
              const imagePath = drawingInfo.imagePath;
              const canvasId = `canvas-${Guid.create()}`;

              let img = new Image();
              img.crossOrigin = 'anonymous';

              img.onload = async () => {
                let exportCanvas = new fabric.Canvas(canvasId, {
                  renderOnAddRemove: false,
                  enableRetinaScaling: false,
                });

                exportCanvas.setWidth(img.width);
                exportCanvas.setHeight(img.height);

                const f_img = new fabric.Image(img);

                await this.annotationObjectLoader.load(annotationGroups, { canvas: exportCanvas }).then((objects) => {
                  this.connection.bindConnectedObjects(objects);
                  this.canvasManager.bindObjectDecorations(objects);

                  const heightOffset = img.height / 2;
                  const widthOffset = img.width / 2;

                  objects.forEach((obj) => {
                    obj.top = obj.top - this.OFFSET_TOP + heightOffset;
                    obj.left = obj.left - this.OFFSET_LEFT + widthOffset;
                    exportCanvas.add(obj);

                    if (Array.isArray(obj.decorations)) {
                      obj.decorations.forEach((decoration) => {
                        decoration.top = decoration.top - this.OFFSET_TOP + heightOffset;
                        decoration.left = decoration.left - this.OFFSET_LEFT + widthOffset;
                        exportCanvas.add(decoration);
                      });
                    }
                  });
                });

                exportCanvas.setBackgroundImage(f_img, null, { originX: 'left', originY: 'top' });
                exportCanvas.requestRenderAll();

                const orientation: 'p' | 'l' | 'portrait' | 'landscape' =
                  exportCanvas.width > exportCanvas.height ? 'l' : 'p';
                const { width: pxWidth, height: pxHeight } = exportCanvas;

                let doc = new jsPDF(orientation, 'px', [pxWidth, pxHeight]);

                const svgContainer = document.createElement('div');

                try {
                  svgContainer.innerHTML = exportCanvas.toSVG();
                } catch (error) {
                  reject();
                }

                const element = svgContainer.querySelector('svg');

                svg2pdf(element, doc)
                  .then(() => {
                    const result = doc.save(`${drawingInfo.name}.pdf`);
                    resolve(result);
                  })
                  .catch((error) => {
                    console.error('Conversion from SVG to PDF failed.');
                    console.error(error);
                    console.info('Trying again with PNG instead.');

                    /* TRY EXPORTING AS PNG and download the PDF*/
                    const orientation: any = exportCanvas.width > exportCanvas.height ? 'l' : 'p';
                    const mmWidth = (exportCanvas.width * 25.4) / 96;
                    const mmHeight = (exportCanvas.height * 25.4) / 96;
                    const canvasImage = this._exportCanvasImage(exportCanvas, 'PNG');

                    const exportedDoc = new jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
                    exportedDoc.addImage(canvasImage, 'JPEG', 0, 0, mmWidth, mmHeight);
                    const saved = exportedDoc.save(`${drawingInfo.name}.pdf`);
                    if (saved) {
                      resolve(saved);
                    } else {
                      reject();
                    }
                  });
              };

              img.src = imagePath + '?_';
            });
        });
      })
    );
  }

  private _exportCanvasImage(canvas, format: 'JPEG' | 'PNG') {
    return canvas.toDataURL({
      format,
      quality: 1,
      multiplier: 1,
      left: 0,
      top: 0,
      width: canvas.getWidth(),
      height: canvas.getHeight(),
    });
  }
}
