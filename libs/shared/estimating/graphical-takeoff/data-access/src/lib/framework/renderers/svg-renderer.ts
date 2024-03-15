import { Injectable } from '@angular/core';
import { RequestUtils } from '../utils/request-utils';

@Injectable({
  providedIn: 'root',
})
export class SvgRenderer {
  private ctx: CanvasRenderingContext2D;
  public cachedSVGsByUrl = new Map<string, fabric.Group>();

  constructor(private requestUtilService: RequestUtils) {}

  setCanvasContext(canvasContext: CanvasRenderingContext2D) {
    this.ctx = canvasContext;
  }

  /**
   * @param cacheMissCallback if failing to render because cache is missing, this function is ran after cache is updated
   */
  renderFromCacheByUrl(
    svgUrl: string,
    size: number = null,
    fill: string = null,
    strokeColor: string = null,
    cacheMissCallback: () => void = null,
    left = 0,
    top = 0
  ) {
    const svgGroup = this.cachedSVGsByUrl.get(svgUrl);
    if (!svgGroup) {
      this.cacheByUrl(svgUrl, cacheMissCallback).catch(console.warn);
      throw `SVG render of "${svgUrl}" is not cached.`;
    }

    this.renderSvgGroup(svgGroup, { size, fill, strokeColor, left, top });
    return svgGroup;
  }

  async renderFromString(svgString: string, size: number, fill: string, strokeColor: string) {
    const svgGroup = await this.loadSvgFromString(svgString);
    this.renderSvgGroup(svgGroup, { size, fill, strokeColor, left: 0, top: 0 });
  }

  cacheByUrl(svgUrl: string, callback = null): Promise<void> {
    return this.requestUtilService
      .honorInProgress(`svgRenderer.cacheByUrl(${svgUrl})`, () => {
        return this._cacheByUrl(svgUrl);
      })
      .then(() => {
        callback && callback();
      });
  }

  private _cacheByUrl(svgUrl: string): Promise<void> {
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
          this.loadSvgFromString(response.response)
            .then((svgGroup) => {
              cache.set(svgUrl, svgGroup);
              resolve();
            })
            .catch(reject);
        },
      });
    });
  }

  private loadSvgFromString(svgString: string): Promise<fabric.Group> {
    return new Promise((resolve, reject) => {
      try {
        fabric.loadSVGFromString(svgString, (svgObjects) => {
            svgObjects.forEach((x) => x.set({ objectCaching: false }));
            const svgGroup = new fabric.Group(svgObjects);
            svgGroup.set({
              objectCaching: false,
              left: 0,
              top: 0,
            });

            resolve(svgGroup);
          });
      } catch (e) {
        reject(e);
      }
    });
  }

  private prepareSvgGroup(
    svgGroup: fabric.Group,
    options: { size: number; fill: string; strokeColor: string; left: number; top: number }
  ) {
    const { size, fill, strokeColor, left, top } = options;

    if (svgGroup.width > svgGroup.height) {
      svgGroup.scaleToWidth(size);
    } else {
      svgGroup.scaleToHeight(size);
    }

    svgGroup._objects.forEach((x) => {
      if (fill && x.fill) {
        x.fill = fill;
      }
      if (strokeColor && x.stroke) {
        x.stroke = strokeColor;
      }
    });

    svgGroup.left = left;
    svgGroup.top = top;
  }

  private renderSvgGroup(
    svgGroup: fabric.Group,
    options: { size: number; fill: string; strokeColor: string; left: number; top: number }
  ) {
    this.prepareSvgGroup(svgGroup, options);

    if (this.ctx) {
      svgGroup.render(this.ctx);
    }
  }

  outputSVGGroup(
    svgUrl: string,
    options: { size: number; fill: string; strokeColor: string; left: number; top: number }
  ): string {
    const svgGroup = this.cachedSVGsByUrl.get(svgUrl);
    this.prepareSvgGroup(svgGroup, options);
    return svgGroup.toSVG();
  }
}
