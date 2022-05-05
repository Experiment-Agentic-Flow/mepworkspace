import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '../+state/drawings.facade';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { fabric } from 'fabric';
import { Guid } from 'guid-typescript';
import { jsPDF } from 'jspdf';
import { AnnotationObjectLoader } from 'libs/shared/annotations/util/src/lib/annotation-object.loader';
import Connection from 'libs/shared/canvas-framework/util/src/lib/core/connection';
import { from, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { svg2pdf } from 'svg2pdf.js';
import { AnnotationsService } from '../../../../../annotations/data-access/src/lib/services/annotations.service';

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
    private annotationService: AnnotationsService
  ) {}

  exportDrawings(drawingIds: string[]): Observable<boolean> {
    return from(new Promise<boolean>((resolve, reject) => {
      let drawings: Drawing[];
      this.drawingsFacade.allDrawings$.pipe(take(1)).subscribe((_drawings) => (drawings = _drawings));

      drawingIds.forEach((drawingId) => {
        this.annotationService
          .loadAnnotationsForDrawing(drawingId)
          .pipe(take(1))
          .subscribe((annotationGroups: AnnotationGroup[]) => {
            const drawingInfo = drawings.find((x) => x.id === drawingId);
            const imagePath = drawingInfo.imagePath;
            const canvasId = `canvas-${Guid.create()}`;

            let img = new Image();
            img.crossOrigin = 'anonymous';

            img.onload = async () => {
              let exportCanvas = new fabric.Canvas(canvasId, { renderOnAddRemove: false, enableRetinaScaling: false });

              exportCanvas.setWidth(img.width);
              exportCanvas.setHeight(img.height);

              const f_img = new fabric.Image(img);

              await this.annotationObjectLoader.load(annotationGroups, { canvas: exportCanvas }).then((objects) => {
                const canvasObjects = exportCanvas.getObjects();
                this.connection.bindConnectedObjects(canvasObjects);
                this.canvasManager.bindObjectDecorations(canvasObjects);

                const heightOffset = img.height / 2;
                const widthOffset = img.width / 2;

                objects.forEach((objs) => {
                  objs.top = objs.top - this.OFFSET_TOP + heightOffset;
                  objs.left = objs.left - this.OFFSET_LEFT + widthOffset;
                  exportCanvas.add(objs);

                  if (Array.isArray(objs.decorations)) {
                    objs.decorations.forEach((decoration) => {
                      decoration.top = decoration.top - this.OFFSET_TOP + heightOffset;
                      decoration.left = decoration.left - this.OFFSET_LEFT + widthOffset;
                      exportCanvas.add(decoration);
                    });
                  }
                });
              });

              exportCanvas.setBackgroundImage(f_img, null, { originX: 'left', originY: 'top' });
              exportCanvas.requestRenderAll();

              const orientation: 'p' |'l' | 'portrait' | 'landscape' = exportCanvas.width > exportCanvas.height ? 'l' : 'p';
              const { width: pxWidth, height: pxHeight }  = exportCanvas;

              let doc = new jsPDF(orientation, 'px', [pxWidth, pxHeight]);

              const svgContainer = document.createElement('div');
              const randomId = 'svgViewer' + Guid.create();
              svgContainer.setAttribute('id', randomId);

              try {
                svgContainer.innerHTML = exportCanvas.toSVG();
              }
              catch(error){
                reject();
              }

              const element = svgContainer.querySelector('svg');

              svg2pdf(element, doc)
                .then(() => {
                  doc.save(`${drawingInfo.name}.pdf`);
                  resolve(true);
                })
                .catch((error) => {
                  reject();
                });
            };

            img.src = imagePath + '?_';
          });
      });
    }));
  }
}
