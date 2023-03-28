import { Injectable } from '@angular/core';
import { CanvasManager, Connection } from '@hcworkspace/shared/canvas-framework/util';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import jsPDF from 'jspdf';
import ActiveCanvas from 'libs/shared/canvas-framework/util/src/lib/+state/active-canvas';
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
  private readonly ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR = '#A10000';
  private readonly OVERLAY_IMAGE_DEFAULT_OVERLAY_COLOR = '#012394';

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

  async createCanvasForOverlayExport(overlay: DrawingOverlay) {
    const canvas = await this.createCanvasFromOverlay(overlay);
    canvas.requestRenderAll();

    return canvas;
  }

  private async createCanvasFromDrawing(drawing: Drawing) {
    const canvas = new fabric.Canvas(null, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      backgroundColor: 'white',
    });

    const imagePath = drawing.imagePath || drawing.pngPath;
    const img = await this.setBackgroundImage(canvas, imagePath, drawing.rotation, drawing.transformMatrix);

    this.setImagePositionOnCanvas(img, canvas);

    return canvas;
  }

  private async createCanvasFromOverlay(overlay: DrawingOverlay) {
    const canvas = new fabric.Canvas(null, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      backgroundColor: 'white',
    });

    const imagePath = overlay.initialDrawingPath;
    const img = await this.setBackgroundImage(canvas, imagePath, 0, overlay.initialDrawingMatrix, overlay.initialDrawingColor || this.ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR);

    this.setImagePositionOnCanvas(img, canvas);

    if (overlay){
      const overlayImage = await this.setOverlayImage(canvas, overlay);
      overlayImage.top = img.top + overlay.revisedDrawingMatrix.ty;
      overlayImage.left = img.left + overlay.revisedDrawingMatrix.tx;

      //this.setImagePositionOnCanvas(overlayImage, canvas);
    }

    return canvas;
  }


  private setImagePositionOnCanvas(img: fabric.Image, canvas: fabric.Canvas) {
    const coords = img.calcACoords();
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
    transformMatrix: TransformMatrix,
    color: string = null
  ) {
    
    return new Promise<fabric.Image>((resolve) => {
      canvas.setBackgroundImage(
        imageUrl,
        () => {
          const image = canvas.backgroundImage as fabric.Image;

          if (color){
            ActiveCanvas.applyColorToImage(image, color, true);
          }

          ActiveCanvas.applyImageOptions(image, transformMatrix, rotation)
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

  private setOverlayImage(canvas: fabric.Canvas, overlay: DrawingOverlay) {
    const imageOptions = {
      originX: 'center',
      originY: 'center',
    };

    return new Promise<fabric.Image>((resolve) => {
      canvas.setOverlayImage(
        overlay.revisedDrawingPath,
        () => {
          const image = canvas.overlayImage as fabric.Image;

          ActiveCanvas.applyColorToImage(image, overlay.revisedDrawingColor || this.OVERLAY_IMAGE_DEFAULT_OVERLAY_COLOR, true);
          ActiveCanvas.applyImageOptions(image, overlay.revisedDrawingMatrix, 0);
          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }

  public exportCanvasToPdf(canvas: fabric.Canvas): jsPDF {
    const INCH_TO_MM = 25.4;
    const DPI = 96;

    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const mmWidth = +((canvas.width * INCH_TO_MM) / DPI).toFixed(2);
    const mmHeight = +((canvas.height * INCH_TO_MM) / DPI).toFixed(2);
    const dataUrl = this.canvasToDataURL(canvas);

    const exportedDoc = new libs.jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
    exportedDoc.addImage(dataUrl, 'JPEG', 0, 0, mmWidth, mmHeight);
    return exportedDoc;
  }

  private canvasToDataURL(canvas: fabric.Canvas) {
    return canvas.toDataURL({
      format: 'JPEG',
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
