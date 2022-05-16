import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { fabric } from 'fabric';
import { Guid } from 'guid-typescript';
import jsPDF from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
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

  async getDocumentForExport(drawing: Drawing, annotationGroups: AnnotationGroup[]): Promise<jsPDF> {
    const imagePath = drawing.imagePath;
    const canvasId = `canvas-${Guid.create()}`;

    const img = await this.loadImage(imagePath + '?_');

    const exportCanvas = new fabric.Canvas(canvasId, {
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

    const orientation = exportCanvas.width > exportCanvas.height ? 'l' : 'p';
    const { width: pxWidth, height: pxHeight } = exportCanvas;

    const doc = new jsPDFConstants.jsPDF(orientation, 'px', [pxWidth, pxHeight]);

    const svgContainer = document.createElement('div');
    svgContainer.innerHTML = exportCanvas.toSVG();

    const element = svgContainer.querySelector('svg');

    try {
      await jsPDFConstants.svg2pdf(element, doc);
      return doc;
    } catch (error) {
      console.error('Conversion from SVG to PDF failed.');
      console.error(error);
      console.info('Trying again with PNG instead.');
      return ExportProcessor.exportAsPng(exportCanvas);
    }
  }

  private async loadImage(url: string) {
    return new Promise<HTMLImageElement>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => resolve(img);
    });
  }

  private static exportAsPng(canvas: fabric.Canvas): jsPDF {
    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const mmWidth = (canvas.width * 25.4) / 96;
    const mmHeight = (canvas.height * 25.4) / 96;
    const canvasImage = ExportProcessor._exportCanvasImage(canvas, 'PNG');

    const exportedDoc = new jsPDFConstants.jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
    exportedDoc.addImage(canvasImage, 'PNG', 0, 0, mmWidth, mmHeight);
    return exportedDoc;
  }

  private static _exportCanvasImage(canvas: fabric.Canvas, format: 'JPEG' | 'PNG') {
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
