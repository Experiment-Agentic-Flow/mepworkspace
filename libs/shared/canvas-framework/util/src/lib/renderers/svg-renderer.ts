import { Injectable } from '@angular/core';
import { RequestUtils } from '../utils/request-utils';

@Injectable({
  providedIn: 'root'
})
export class SvgRenderer{
  private ctx: CanvasRenderingContext2D
  public cachedSVGsByUrl: Map<string,  object> = new Map<string, object>();

  constructor(private requestUtilService: RequestUtils){}

  setCanvasContext = (canvasContext) => this.ctx = canvasContext;

  renderFromCacheByUrl(svgUrl, size = null, fill = null, strokeColor = null, cacheMissCallback = null) {
    const svgGroup = this.cachedSVGsByUrl.get(svgUrl);
    if (!svgGroup) {
      this.cacheByUrl(svgUrl, cacheMissCallback).catch(console.warn);
      throw `SVG render of "${svgUrl}" is not cached.`;
    }

    return this.renderSvgGroup(svgGroup, size, fill, strokeColor);
  }

  public cacheByUrl(svgUrl, callback = null): Promise<void>{
    return this.requestUtilService.honorInProgress(`svgRenderer.cacheByUrl(${svgUrl})`,
        () => { return this._cacheByUrl(svgUrl); })
        .then(() => {
      callback && callback();
    });
  }

  _cacheByUrl(svgUrl): Promise<void> {
    if (!svgUrl) {
      return Promise.reject('Invalid url.');
    }

    if (this.cachedSVGsByUrl.has(svgUrl)) {
      return Promise.resolve();
    }
    const cache = this.cachedSVGsByUrl;

    return new Promise((resolve, reject) => {
      fabric.util.request(svgUrl, {
        method: 'get',
        onComplete: (response) => {
          try {
            fabric.loadSVGFromString(
                response.response,
                function (svgObjects) {
                  svgObjects.forEach((x) => x.set({ objectCaching: false }));
                  const svgGroup = new fabric.Group(svgObjects);
                  svgGroup.set({
                    objectCaching: false,
                    left: 0,
                    top: 0,
                  });

                  cache.set(svgUrl, svgGroup);

                  resolve();
                }
            );
          } catch (e) {
            reject(e);
          }
        },
      });
    });
  }

  renderSvgGroup(svgGroup, size, fill, strokeColor) {
    if (svgGroup.width > svgGroup.height) {
      svgGroup.scaleToWidth(size);
    } else {
      svgGroup.scaleToHeight(size);
    }

    svgGroup._objects.forEach(x => {
      if (fill && x.fill) {
        x.fill = fill;
      }
      if (strokeColor && x.stroke) {
        x.stroke = strokeColor;
      }
    });

    if (this.ctx) {
      svgGroup.render(this.ctx);
    }

    return svgGroup;
  }
}