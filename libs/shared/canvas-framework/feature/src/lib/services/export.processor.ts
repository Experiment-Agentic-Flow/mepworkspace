import { Injectable } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { fabric } from 'fabric';
import { Guid } from 'guid-typescript';
import jsPDF from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import Connection from '../../../../util/src/lib/core/connection';

export const jsPDFConstants = {
  jsPDF,
  svg2pdf,
};

@Injectable({
  providedIn: 'root',
})
export class ExportProcessor {
  private readonly OFFSET_TOP = 75;
  private readonly OFFSET_LEFT = 150;

  constructor(
    private connection: Connection,
    private annotationObjectLoader: AnnotationObjectLoader,
    private canvasManager: CanvasManager
  ) {}


  getDocumentForExport(drawing, annotationGroups): Promise<jsPDF> {
   return new Promise((resolve, reject) => {
     const imagePath = drawing.imagePath;
     const canvasId = `canvas-${Guid.create()}`;

     const img = new Image();
     img.crossOrigin = 'anonymous';

     img.onload = async () => {
       let exportCanvas = new fabric.Canvas(canvasId, {
         renderOnAddRemove: false,
         enableRetinaScaling: false,
       });

       exportCanvas.setWidth(img.width);
       exportCanvas.setHeight(img.height);

       const f_img = new fabric.Image(img);

       const objects = await this.annotationObjectLoader.load(annotationGroups, { canvas: exportCanvas });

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

       exportCanvas.setBackgroundImage(f_img, null, { originX: 'left', originY: 'top' });
       exportCanvas.requestRenderAll();

       const orientation: 'p' | 'l' | 'portrait' | 'landscape' = exportCanvas.width > exportCanvas.height ? 'l' : 'p';
       const { width: pxWidth, height: pxHeight } = exportCanvas;

       let doc = new jsPDFConstants.jsPDF(orientation, 'px', [pxWidth, pxHeight]);

       const svgContainer = document.createElement('div');

       try {
         svgContainer.innerHTML = exportCanvas.toSVG();
       } catch (error) {
         reject(error);
         console.log(error);
       }

       const element = svgContainer.querySelector('svg');

       jsPDFConstants.svg2pdf(element, doc)
           .then((res) => {
             resolve(doc);
           })
           .catch((error) => {
             console.error('Conversion from SVG to PDF failed.');
             console.error(error);
             console.info('Trying again with PNG instead.');
             return resolve(ExportProcessor.exportAsPng(exportCanvas));
           });
     };

     img.src = imagePath + '?_';
   });
  }

  private static exportAsPng(canvas): jsPDF {
    const orientation: any = canvas.width > canvas.height ? 'l' : 'p';
    const mmWidth = (canvas.width * 25.4) / 96;
    const mmHeight = (canvas.height * 25.4) / 96;
    const canvasImage = ExportProcessor._exportCanvasImage(canvas, 'PNG');

    const exportedDoc = new jsPDFConstants.jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
    exportedDoc.addImage(canvasImage, 'PNG', 0, 0, mmWidth, mmHeight);
    return exportedDoc;
  }

  private static _exportCanvasImage(canvas, format: 'JPEG' | 'PNG') {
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
