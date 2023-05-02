import { Injectable } from '@angular/core';
import { CanvasManager, Connection, ActiveCanvas } from '@hcworkspace/shared/canvas-framework/util';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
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

    this.setCanvasSize([img], canvas);

    return canvas;
  }

  private async createCanvasFromOverlay(overlay: DrawingOverlay) {
    if (overlay){
      const canvas = new fabric.Canvas(null, {
        renderOnAddRemove: false,
        enableRetinaScaling: false,
        backgroundColor: 'white',
      });

      let backgroundImage = await this.loadImage(overlay.initialDrawingPath, 0, overlay.initialDrawingMatrix)
      let overlayImage = await this.loadImage(overlay.revisedDrawingPath, 0, overlay.initialDrawingMatrix)
      
      ActiveCanvas.setCanvasTextureSize([backgroundImage, overlayImage]);
      canvas.requestRenderAll();
     
      backgroundImage = await this.setBackgroundImage(canvas, backgroundImage, 0, overlay.initialDrawingMatrix);
      ActiveCanvas.applyColorToImage(backgroundImage, overlay.initialDrawingColor || this.ACTIVE_DRAWING_DEFAULT_OVERLAY_COLOR);

      overlayImage =  await this.setOverlayImage(canvas, overlayImage, overlay.revisedDrawingColor, overlay.revisedDrawingMatrix);

      this.setCanvasSize([backgroundImage, overlayImage], canvas);

      return canvas;
    }
  }

  private setCanvasSize(images: fabric.Image[], canvas: fabric.Canvas) {
    let canvasWidth = 0
    let canvasHeight = 0

    images.forEach((image) => {
      const coords = image.calcACoords();
      const { minX, maxX, minY, maxY } = this.getMinMaxFromCoords(coords);
  
      const width =  Math.ceil(maxX - minX);
      canvasWidth = width > canvasWidth ? width : canvasWidth;

      const height = Math.ceil(maxY - minY);
      canvasHeight = height > canvasHeight ? height : canvasHeight
    });

    canvas.setWidth(canvasWidth);
    canvas.setHeight(canvasHeight);

    return canvas;
  }

  private setBackgroundImage(
    canvas: fabric.Canvas,
    image: string | fabric.Image,
    rotation: number,
    transformMatrix: TransformMatrix
  ) {
    
    return new Promise<fabric.Image>((resolve) => {
      canvas.setBackgroundImage(
        image,
        () => {
          const image = canvas.backgroundImage as fabric.Image;
          
          ActiveCanvas.applyImageOptions(image, transformMatrix, rotation);
          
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

    const legendObject = await this.legendProcessor.generateActiveLegendOnCanvas(drawing, objects, canvas);
    if (legendObject) {
      objects.push(legendObject);
    }

    objects.forEach((obj) => {
      canvas.add(obj);

      if (Array.isArray(obj.decorations)) {
        obj.decorations.forEach((decoration) => {
          canvas.add(decoration);
        });
      }
    });
  }

  private setOverlayImage(canvas: fabric.Canvas, revisedDrawing: fabric.Image, revisedDrawingColor: string, revisedDrawingMatrix: TransformMatrix) {
    return new Promise<fabric.Image>((resolve) => {
      canvas.setOverlayImage(
        revisedDrawing,
        () => {
          const image = canvas.overlayImage as fabric.Image;

          ActiveCanvas.applyColorToImage(image, revisedDrawingColor || this.OVERLAY_IMAGE_DEFAULT_OVERLAY_COLOR);
          ActiveCanvas.removeWhiteFromImage(image);
          ActiveCanvas.applyImageOptions(image, revisedDrawingMatrix, 0);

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
      left: -canvas.width / 2 + this.OFFSET_LEFT, //if 0, origin point is center of the image
      top: -canvas.height / 2 + this.OFFSET_TOP,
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

  private loadImage(    
    imageUrl: string,
    rotation: number,
    transformMatrix: TransformMatrix
  ) {
    
    return new Promise<fabric.Image>((resolve) => {
      fabric.Image.fromURL(
        imageUrl,
        (image) => {
          ActiveCanvas.applyImageOptions(image, transformMatrix, rotation);
          
          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }
}
