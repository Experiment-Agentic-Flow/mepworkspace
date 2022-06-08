import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectLoader } from '@hcworkspace/shared/annotations/util';
import { CanvasManager, Connection, SymbolPointRenderer } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { ImageUtil } from '@hcworkspace/shared/util';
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
    private imageUtil: ImageUtil,
    private legendProcessor: LegendProcessor,
    private symbolPointRenderer: SymbolPointRenderer,
  ) {}

  async createCanvasForExport(drawing: Drawing, annotationGroups: AnnotationGroup[]) {
    const imagePath = drawing.imagePath;
    const canvasId = `canvas-${Guid.create()}`;

    const img = await this.imageUtil.loadImage(imagePath + '?_');

    const canvas = new fabric.Canvas(canvasId, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
    });

    const uniqueSymbolPoints = [
      ...new Set(
          annotationGroups
              .map((x) => x.annotations)
              .reduce((acc, val) => acc.concat(val), [])
              .filter((a) => a.circleStyle === 'symbolPoint')
              .map((x) => x.symbolPointId)
      ),
    ];

    if (uniqueSymbolPoints.length) {
      await this.symbolPointRenderer.cacheSymbolPoints(uniqueSymbolPoints);
    }

    canvas.setWidth(img.width);
    canvas.setHeight(img.height);

    const f_img = new fabric.Image(img);

    const objects = await this.annotationObjectLoader.load(annotationGroups, { canvas });

    this.connection.bindConnectedObjects(objects);
    this.canvasManager.bindObjectDecorations(objects);

    const heightOffset = img.height / 2;
    const widthOffset = img.width / 2;

    const legendObject = await this.legendProcessor.generateActiveLegendOnCanvas(drawing, objects, canvas);
    if (legendObject) {
      objects.push(legendObject);
    }

    objects.forEach((obj) => {
      obj.top = obj.top - this.OFFSET_TOP + heightOffset;
      obj.left = obj.left - this.OFFSET_LEFT + widthOffset;
      canvas.add(obj);

      if (Array.isArray(obj.decorations)) {
        obj.decorations.forEach((decoration) => {
          decoration.top = decoration.top - this.OFFSET_TOP + heightOffset;
          decoration.left = decoration.left - this.OFFSET_LEFT + widthOffset;
          canvas.add(decoration);
        });
      }
    });

    canvas.setBackgroundImage(f_img, null, { originX: 'left', originY: 'top' });
    canvas.requestRenderAll();

    return canvas;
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
}
