import { Injectable } from '@angular/core';
import { CIRCLE_STYLES } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { CanvasRenderer } from './canvas-renderer';

@Injectable({
  providedIn: 'root'
})
export class PointStyleRenderer {
 constructor(private canvasRenderer: CanvasRenderer){ }

  render(canvas, style){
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
    try {
      this._render(style.circleStyle, style.size, style.fill, style.stroke, style.cacheMissCallback);
    } catch (err) {
        console.warn('Failed to render point style.', err);
      // @ts-ignore
      this.canvasRenderer.renderCircle(AnnotationsConstants.OBJECT_CONSTANTS.DEFAULT.RADIUS, 'red');
    }
  }

  _render(circleStyle, size, fill, stroke, cacheMissCallback) {
    switch (circleStyle) {
      case CIRCLE_STYLES.circleOutline:
        this.canvasRenderer.renderTransparentCircle(size / 2);
        this.canvasRenderer.renderCircleOutline(size / 2, stroke);
        break;
      case CIRCLE_STYLES.cross:
        this.canvasRenderer.renderCross(size, size / 3, fill, stroke);
        break;
      case CIRCLE_STYLES.crossDiagonal:
        this.canvasRenderer.renderCrossDiagonal(size, size / 3, fill, stroke);
        break;
      case CIRCLE_STYLES.square:
        this.canvasRenderer.renderSquare(size, fill, stroke);
        break;
      case CIRCLE_STYLES.squareOutline:
        this.canvasRenderer.renderTransparentSquare(size);
        this.canvasRenderer.renderSquareOutline(size, stroke);
        break;
      case CIRCLE_STYLES.triangle:
        this.canvasRenderer.renderTriangle(size, fill, stroke);
        break;
      case CIRCLE_STYLES.triangleOutline:
        this.canvasRenderer.renderTransparentTriangle(size);
        this.canvasRenderer.renderTriangleOutline(size, stroke);
        break;
      case CIRCLE_STYLES.circle:
      default:
        this.canvasRenderer.renderCircle(size / 2, fill, stroke);
        break;
    }
  }
}