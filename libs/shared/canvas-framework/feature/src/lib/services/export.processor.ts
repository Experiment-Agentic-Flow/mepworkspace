import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/estimating/annotations/util';
import { CanvasManager, Connection } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { ImageUtil } from '@hcworkspace/shared/legacy/util';
import { fabric } from 'fabric';
import { Guid } from 'guid-typescript';
import jsPDF from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import { LegendProcessor } from './legend.processor';

export const libs = {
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
    private annotationObjectLoader: AnnotationObjectLoader,
    private canvasManager: CanvasManager,
    private connection: Connection,
    private legendProcessor: LegendProcessor
  ) {}

  async createCanvasForExport(drawing: Drawing, annotationGroups: AnnotationGroup[]) {
    const canvas = await this.createCanvasFromDrawing(drawing);

    await this.addAnnotationsToCanvas(canvas, drawing, annotationGroups);
    canvas.requestRenderAll();

    return canvas;
  }

  private async createCanvasFromDrawing(drawing: Drawing) {
    const canvas = new fabric.Canvas(null, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
    });

    const imagePath = drawing.imagePath || drawing.pngPath;
    const img = await this.setBackgroundImage(canvas, imagePath, drawing.rotation, drawing.transformMatrix);

    const coords = img.calcCoords();
    const { minX, maxX, minY, maxY } = this.getMinMaxFromCoords(coords);

    const width = Math.ceil(maxX - minX);
    canvas.setWidth(width);
    const height = Math.ceil(maxY - minY);
    canvas.setHeight(height);

    img.top -= minY;
    img.left -= minX;

    return canvas;
  }

  private setBackgroundImage(
    canvas: fabric.Canvas,
    imageUrl: string,
    rotation: number,
    transformMatrix: TransformMatrix
  ) {
    const imageOptions = {
      originX: 'left',
      originY: 'top',
      angle: rotation,
    };

    return new Promise<fabric.Image>((resolve) => {
      canvas.setBackgroundImage(
        imageUrl,
        () => {
          const image = canvas.backgroundImage as fabric.Image;
          if (transformMatrix) {
            const { a, b, c, d, tx, ty } = transformMatrix;
            (fabric.util as any).applyTransformToObject(image, [a, b, c, d, tx, ty]);
            delete imageOptions.angle;
          }
          image.setOptions(imageOptions);
          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }

  private async addAnnotationsToCanvas(canvas: fabric.Canvas, drawing: Drawing, annotationGroups: AnnotationGroup[]) {
    const objects = await this.annotationObjectLoader.load(annotationGroups, { canvas, clearCanvas: false });

    this.canvasManager.setDrawingScale(drawing.scale);
    this.connection.bindConnectedObjects(objects);
    this.canvasManager.bindObjectDecorations(objects);

    const offsetX = -this.OFFSET_LEFT + canvas.width / 2;
    const offsetY = -this.OFFSET_TOP + canvas.height / 2;

    const legendObject = await this.legendProcessor.generateActiveLegendOnCanvas(drawing, objects, canvas);
    if (legendObject) {
      objects.push(legendObject);
    }

    objects.forEach((obj) => {
      obj.left += offsetX;
      obj.top += offsetY;
      canvas.add(obj);

      if (Array.isArray(obj.decorations)) {
        obj.decorations.forEach((decoration) => {
          decoration.left += offsetX;
          decoration.top += offsetY;
          canvas.add(decoration);
        });
      }
    });
  }

  public async exportCanvasToSvgPdf(canvas: fabric.Canvas) {
    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const { width: pxWidth, height: pxHeight } = canvas;

    const doc = new libs.jsPDF(orientation, 'px', [pxWidth, pxHeight]);

    const svgContainer = document.createElement('div');
    svgContainer.innerHTML = canvas.toSVG();

    const element = svgContainer.querySelector('svg');

    await libs.svg2pdf(element, doc);

    return doc;
  }

  public exportCanvasToPngPdf(canvas: fabric.Canvas): jsPDF {
    const INCH_TO_MM = 25.4;
    const DPI = 96;

    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const mmWidth = (canvas.width * INCH_TO_MM) / DPI;
    const mmHeight = (canvas.height * INCH_TO_MM) / DPI;
    const canvasImage = this.canvasToDataURL(canvas, 'PNG');

    const exportedDoc = new libs.jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
    exportedDoc.addImage(canvasImage, 'PNG', 0, 0, mmWidth, mmHeight);
    return exportedDoc;
  }

  private canvasToDataURL(canvas: fabric.Canvas, format: 'JPEG' | 'PNG') {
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

  private getMinMaxFromCoords(coordsObj: {
    bl: { x: number; y: number };
    br: { x: number; y: number };
    tl: { x: number; y: number };
    tr: { x: number; y: number };
  }) {
    const { bl, br, tl, tr } = coordsObj;
    const coords = [bl, br, tl, tr];

    const xCoords = coords.map((c) => c.x);
    const minX = Math.min(...xCoords);
    const maxX = Math.max(...xCoords);

    const yCoords = coords.map((c) => c.y);
    const minY = Math.min(...yCoords);
    const maxY = Math.max(...yCoords);

    return { minX, maxX, minY, maxY };
  }
}
