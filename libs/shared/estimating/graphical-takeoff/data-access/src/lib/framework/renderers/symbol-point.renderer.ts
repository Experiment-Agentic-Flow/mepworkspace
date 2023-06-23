import { Injectable } from '@angular/core';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasRenderer } from './canvas-renderer';
import { SvgRenderer } from './svg-renderer';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointRenderer {
  private ctx: CanvasRenderingContext2D;
  private symbolPoints: SymbolPoint[];

  constructor(private canvasRenderer: CanvasRenderer, private svgRenderer: SvgRenderer, stateService: StateService) {
    stateService.symbolPoints$.subscribe((x) => (this.symbolPoints = x));
  }

  setCanvasContext = (canvasContext) => (this.ctx = canvasContext);

  render(symbolPointId, size, fill, stroke, cacheMissCallback = null) {
    try {
      if (!symbolPointId) {
        throw 'Invalid symbol point id.';
      }

      const symbolPoint = this.symbolPoints.find((x) => x.id === symbolPointId);
      if (!symbolPoint) {
        throw `Symbol id ${symbolPointId} is not cached.`;
      }

      // Render transparent circle to ensure clickable area.
      if (this.ctx) {
        this.canvasRenderer.setCanvasContext(this.ctx);
        this.canvasRenderer.renderTransparentCircle(size / 2);
      } else {
        throw `render failed: ctx is undefined`;
      }

      if (symbolPoint.fileType === 'svg') {
        this.svgRenderer.setCanvasContext(this.ctx);
        this.svgRenderer.renderFromCacheByUrl(symbolPoint.url, size, fill, stroke.color, cacheMissCallback);
      } else {
        throw `"${JSON.stringify(symbolPoint.fileType)}" is not a known symbol point file type.`;
      }
    } catch (err) {
      console.warn(`Failed to render symbol point: "${err}"`);
      if (this.ctx) {
        this.canvasRenderer.setCanvasContext(this.ctx);
        this.canvasRenderer.renderCircle(size / 2, fill, stroke);
      }
    }
  }

  async cacheSymbolPoints(symbolPointIds: string[]) {
    const symbolPoints = this.symbolPoints.filter((x) => symbolPointIds.includes(x.id));
    const cacheRequests = [];
    symbolPoints.forEach(({ url }) => {
      cacheRequests.push(this.svgRenderer.cacheByUrl(url, null));
    });
    return Promise.all(cacheRequests);
  }

  toSVG(symbolPointId: string, size: number, fill: string, strokeColor: string, left = 0, top = 0) {
    const symbolPoint = this.symbolPoints.find((x) => x.id === symbolPointId);
    return this.svgRenderer.outputSVGGroup(symbolPoint.url, { size, fill, strokeColor, left, top });
  }
}
