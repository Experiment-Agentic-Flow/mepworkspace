import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, DrawingOverlay, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { ExportDrawingOptions } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import jsPDF from 'jspdf';
import ActiveCanvas from '../+state/active-canvas';
import { LegendProcessor } from '../legend/legend.processor';
import { AnnotationObjectLoader } from './annotation-object.loader';
import Connection from './connection';
import Decoration from './decoration';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';

export const libs = {
  jsPDF,
};

@Injectable({
  providedIn: 'root',
})
export class ExportProcessor {
  private readonly OFFSET_TOP = 75;
  private readonly OFFSET_LEFT = 150;
  private readonly ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY = 1.0;
  private readonly OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY = 1.0;
  userCompanySettings = this.sharedUserCompanySettingsApi.userCompanySettings;


  constructor(
    private annotationObjectLoader: AnnotationObjectLoader,
    private connection: Connection,
    private decoration: Decoration,
    private imageService: ImageService,
    private legendProcessor: LegendProcessor,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,

  ) {}

  async createCanvasForExport(drawing: Drawing, annotationGroups: AnnotationGroup[], options: ExportDrawingOptions) {
    const canvas = await this.createCanvasFromDrawing(drawing);

    await this.addAnnotationsToCanvas(canvas, drawing, annotationGroups, options);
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

    this.setCanvasSizeFromImages([img], canvas);

    return canvas;
  }
  private async createCanvasFromOverlay(overlay: DrawingOverlay) {
    const canvas = new fabric.Canvas(null, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      backgroundColor: 'white',
    });

    const backgroundImage = await this.loadImage(overlay.initialDrawingPath, 0, overlay.initialDrawingMatrix);
    const overlayImage = await this.loadImage(overlay.revisedDrawingPath, 0, overlay.initialDrawingMatrix);

    ActiveCanvas.setCanvasTextureSize([backgroundImage, overlayImage]);
    canvas.requestRenderAll();

    let opacity = this.getImageOpacity(false, overlay.initialDrawingTransparency);
    await this.setBackgroundImage(canvas, backgroundImage, 0, overlay.initialDrawingMatrix, opacity);
    ActiveCanvas.applyColorToImage(
      backgroundImage,
      this.userCompanySettings().overlaySettings.initialDrawingColor
    );

    opacity = this.getImageOpacity(true, overlay.revisedDrawingTransparency);
    await this.setOverlayImage(
      canvas,
      overlayImage,
      this.userCompanySettings().overlaySettings.revisedDrawingColor,
      opacity,
      overlay.revisedDrawingMatrix
    );

    this.setCanvasSizeFromImages([backgroundImage, overlayImage], canvas);

    return canvas;
  }

  async getAnnotationsImage(
    drawing: Drawing,
    annotationGroups: AnnotationGroup[],
    dimensions: { width: number; height: number },
    options: ExportDrawingOptions
  ) {
    const canvas = new fabric.Canvas(null, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
    });
    canvas.setWidth(dimensions.width);
    canvas.setHeight(dimensions.height);

    await this.addAnnotationsToCanvas(canvas, drawing, annotationGroups, options);

    const dataUrl = this.canvasToDataURL(canvas, 'PNG');
    canvas.dispose();

    const image = await this.imageService.loadImage(dataUrl);
    return image;
  }

  private setCanvasSizeFromImages(images: fabric.Image[], canvas: fabric.Canvas) {
    let canvasWidth = 0;
    let canvasHeight = 0;

    images.forEach((image) => {
      const coords = image.calcACoords();
      const { minX, maxX, minY, maxY } = this.getMinMaxFromCoords(coords);

      const width = Math.ceil(maxX - minX);
      canvasWidth = width > canvasWidth ? width : canvasWidth;

      const height = Math.ceil(maxY - minY);
      canvasHeight = height > canvasHeight ? height : canvasHeight;
    });

    canvas.setWidth(canvasWidth);
    canvas.setHeight(canvasHeight);

    return canvas;
  }

  private transparencyToOpacity(transparency: number): number {
    return transparency && transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1;
  }

  private getImageOpacity(isOverlayImage: boolean, transparency: number) {
    let opacity: number;
    if (transparency !== undefined) {
      opacity = this.transparencyToOpacity(transparency);
    } else {
      opacity = isOverlayImage
        ? this.OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY
        : this.ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY;
    }

    return opacity;
  }

  private setBackgroundImage(
    canvas: fabric.Canvas,
    image: string | fabric.Image,
    rotation: number,
    transformMatrix: TransformMatrix,
    opacity?: number
  ) {
    return new Promise<fabric.Image>((resolve) => {
      canvas.setBackgroundImage(
        image,
        () => {
          const image = canvas.backgroundImage as fabric.Image;

          ActiveCanvas.applyImageOptions(image, transformMatrix, rotation, opacity);

          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }

  private async addAnnotationsToCanvas(
    canvas: fabric.Canvas,
    drawing: Drawing,
    annotationGroups: AnnotationGroup[],
    options: ExportDrawingOptions
  ) {
    const annotationObjects = await this.annotationObjectLoader.load(annotationGroups, { canvas, clearCanvas: false });

    this.connection.bindConnectedObjects(annotationObjects, true);

    this.decoration.bindObjectDecorationsForExport(annotationObjects, drawing.scale, {
      showSegmentLengths: 'includeHorizontalLengths' in options
        ? (options.includeHorizontalLengths ? 'always' : 'never')
        : undefined,
      showVerticalLengths: 'includeVerticalLengths' in options
        ? (options.includeVerticalLengths ? 'always' : 'whenSelected')
        : undefined,
    });

    const allObjects: FabricObject[] = annotationObjects;

    const legendObject: FabricObject = await this.legendProcessor.generateActiveLegendOnCanvas(
      drawing,
      annotationGroups,
      canvas,
      options.includeLegend === true
    );

    if (legendObject) {
      allObjects.push(legendObject);
    }

    allObjects.forEach((obj) => {
      canvas.add(obj);

      if ('decorations' in obj && Array.isArray(obj.decorations)) {
        obj.decorations.forEach((decoration) => {
          canvas.add(decoration);
        });
      }
    });
  }

  private setOverlayImage(
    canvas: fabric.Canvas,
    revisedDrawing: fabric.Image,
    revisedDrawingColor: string,
    revisedOpacity: number,
    revisedDrawingMatrix: TransformMatrix
  ) {
    return new Promise<fabric.Image>((resolve) => {
      canvas.setOverlayImage(
        revisedDrawing,
        () => {
          const image = canvas.overlayImage as fabric.Image;

          ActiveCanvas.applyColorToImage(image, revisedDrawingColor);
          ActiveCanvas.removeWhiteFromImage(image);
          ActiveCanvas.applyImageOptions(image, revisedDrawingMatrix, 0, revisedOpacity, 'multiply');

          resolve(image);
        },
        { crossOrigin: 'anonymous' }
      );
    });
  }

  exportCanvasToPdf(canvas: fabric.Canvas): jsPDF {
    const INCH_TO_MM = 25.4;
    const DPI = 96;

    const orientation = canvas.width > canvas.height ? 'l' : 'p';
    const mmWidth = +((canvas.width * INCH_TO_MM) / DPI).toFixed(2);
    const mmHeight = +((canvas.height * INCH_TO_MM) / DPI).toFixed(2);
    const dataUrl = this.canvasToDataURL(canvas, 'JPEG');

    const exportedDoc = new libs.jsPDF(orientation, 'mm', [mmWidth, mmHeight]);
    exportedDoc.addImage(dataUrl, 'JPEG', 0, 0, mmWidth, mmHeight);
    return exportedDoc;
  }

  private canvasToDataURL(canvas: fabric.Canvas, format: 'JPEG' | 'PNG') {
    return canvas.toDataURL({
      format,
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

  private loadImage(imageUrl: string, rotation: number, transformMatrix: TransformMatrix) {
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