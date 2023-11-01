import { Injectable } from '@angular/core';
import { CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import * as C2S from 'canvas2svg';
import { CanvasRenderer } from './canvas-renderer';
import { SymbolPointRenderer } from './symbol-point.renderer';
export const libs = {
  Canvas2SVG: C2S,
};

export type PointStyleToRender = {
  circleStyle: string;
  symbolPointId: string;
  size: number;
  fill: string;
  stroke: {
    color: string;
    width: number;
  };
  cacheMissCallback?: () => void;
};

@Injectable({
  providedIn: 'root',
})
export class PointStyleRenderer {
  constructor(private canvasRenderer: CanvasRenderer, private symbolPointRenderer: SymbolPointRenderer) {}

  render(
    canvas: {
      ctx: CanvasRenderingContext2D;
      options?: {
        renderFill?: () => void;
        renderStroke?: () => void;
      };
    },
    style: PointStyleToRender
  ) {
    if (!canvas || !canvas.ctx || !style) {
      return;
    }

    this.canvasRenderer.setCanvasContext(canvas.ctx);
    this.canvasRenderer.resetOptions();
    if (canvas.options) {
      if (canvas.options.renderFill) {
        this.canvasRenderer.options.renderFill = canvas.options.renderFill;
      }
      if (canvas.options.renderStroke) {
        this.canvasRenderer.options.renderStroke = canvas.options.renderStroke;
      }
    }
    this.symbolPointRenderer.setCanvasContext(canvas.ctx);
    try {
      this._render(
        style.circleStyle,
        style.symbolPointId,
        style.size,
        style.fill,
        style.stroke,
        style.cacheMissCallback
      );
    } catch (err) {
      console.warn('Failed to render point style.', err);

      this.canvasRenderer.renderCircle(AnnotationsConstants.OBJECT_CONSTANTS.DEFAULT.RADIUS, 'red', null);
    }
  }

  _render(circleStyle, symbolPointId, size, fill, stroke, cacheMissCallback) {
    switch (circleStyle) {
      case CircleStyle.symbolPoint:
        this.symbolPointRenderer.render(symbolPointId, size, fill, stroke, cacheMissCallback);
        break;
      case CircleStyle.circleOutline:
        this.canvasRenderer.renderTransparentCircle(size / 2);
        this.canvasRenderer.renderCircleOutline(size / 2, stroke);
        break;
      case CircleStyle.cross:
        this.canvasRenderer.renderCross(size, size / 3, fill, stroke);
        break;
      case CircleStyle.crossDiagonal:
        this.canvasRenderer.renderCrossDiagonal(size, size / 3, fill, stroke);
        break;
      case CircleStyle.square:
        this.canvasRenderer.renderSquare(size, fill, stroke);
        break;
      case CircleStyle.squareOutline:
        this.canvasRenderer.renderTransparentSquare(size);
        this.canvasRenderer.renderSquareOutline(size, stroke);
        break;
      case CircleStyle.triangle:
        this.canvasRenderer.renderTriangle(size, fill, stroke);
        break;
      case CircleStyle.triangleOutline:
        this.canvasRenderer.renderTransparentTriangle(size);
        this.canvasRenderer.renderTriangleOutline(size, stroke);
        break;
      case CircleStyle.circle:
      default:
        this.canvasRenderer.renderCircle(size / 2, fill, stroke);
        break;
    }
  }

  toSVG(renderStyle: {
    circleStyle: string;
    symbolPointId?: string;
    size: number;
    fill: string;
    stroke: { width: number; color: string };
    left: number;
    top: number;
  }): string {
    const { circleStyle, symbolPointId, size, fill, stroke, left, top } = renderStyle;

    if (circleStyle === CircleStyle.symbolPoint) {
      try {
        return this.symbolPointRenderer.toSVG(symbolPointId, size, fill, stroke.color, left, top);
      } catch (err) {
        console.error(`Failed to render symbol point to svg: "${err}"`);
        // continue to default canvas render
      }
    }

    const width = left * 2;
    const height = top * 2;
    const ctx = new libs.Canvas2SVG(width, height);
    this.canvasRenderer.setCanvasContext(ctx);

    switch (circleStyle) {
      case CircleStyle.circleOutline:
        this.canvasRenderer.renderTransparentCircle(size / 2, { x: left, y: top });
        this.canvasRenderer.renderCircleOutline(size / 2, stroke, { x: left, y: top });
        break;
      case CircleStyle.cross:
        this.canvasRenderer.renderCross(size, size / 3, fill, stroke, { x: left, y: top });
        break;
      case CircleStyle.crossDiagonal:
        this.canvasRenderer.renderCrossDiagonal(size, size / 3, fill, stroke, { x: left, y: top });
        break;
      case CircleStyle.square:
        this.canvasRenderer.renderSquare(size, fill, stroke, { x: left, y: top });
        break;
      case CircleStyle.squareOutline:
        this.canvasRenderer.renderTransparentSquare(size, { x: left, y: top });
        this.canvasRenderer.renderSquareOutline(size, stroke, { x: left, y: top });
        break;
      case CircleStyle.triangle:
        this.canvasRenderer.renderTriangle(size, fill, stroke, { x: left, y: top });
        break;
      case CircleStyle.triangleOutline:
        this.canvasRenderer.renderTransparentTriangle(size, { x: left, y: top });
        this.canvasRenderer.renderTriangleOutline(size, stroke, { x: left, y: top });
        break;
      case CircleStyle.circle:
      default:
        this.canvasRenderer.renderCircle(size / 2, fill, stroke, { x: left, y: top });
        break;
    }
    return ctx.getSerializedSvg();
  }
}
