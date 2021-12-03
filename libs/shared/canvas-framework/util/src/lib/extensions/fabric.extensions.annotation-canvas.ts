import { Injectable, OnDestroy } from '@angular/core';
import { CanvasRenderSettings } from '@hcworkspace/shared/user-settings/model';
import { fabric } from 'fabric';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsAnnotationCanvas implements OnDestroy {
  private renderSettings: CanvasRenderSettings = {
    useCaching: false,
    skipCache: false,
    keepCaching: false,
    cacheMs: 500,
  };

  private readonly unsubscribe = new Subject();

  constructor(stateService: StateService) {
    stateService.renderSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((renderSettings) => {
      Object.assign(this.renderSettings, renderSettings);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  initialize(force = false) {
    if (!force && fabric.AnnotationCanvas) {
      return;
    }

    const renderSettings = this.renderSettings;

    const extension: Partial<fabric.AnnotationCanvas> = {
      searchPossibleTarget(possibleTarget: fabric.Object, pointer: { x: number; y: number }): boolean {
        return Boolean(this._searchPossibleTargets([possibleTarget], pointer));
      },

      requestRenderAll() {
        if (!this.getContext()) {
          // nothing to render on (the canvas may have been disposed)
          return this.cancelRequestedRender(true);
        }
        if (!this.isUpdatingRenderAllCache) {
          return this.callSuper('requestRenderAll');
        }
        return this;
      },

      cancelRequestedRender(force) {
        if (force || !this.isUpdatingRenderAllCache) {
          return this.callSuper('cancelRequestedRender');
        }
        return this;
      },

      clear() {
        this.getObjects().forEach((obj) => this.remove(obj));
        return this.callSuper('clear');
      },

      setCanvasPanZoom(absolutePanX: number, absolutePanY: number, zoomValue: number) {
        const vpt: number[] = this.viewportTransform.slice(0);
        vpt[0] = zoomValue;
        vpt[3] = zoomValue;
        vpt[4] = absolutePanX;
        vpt[5] = absolutePanY;
        this.setViewportTransform(vpt);
      },

      getCanvasPanZoom() {
        const vpt: number[] = this.viewportTransform;
        return {
          zoomValue: vpt[0],
          absolutePanX: vpt[4],
          absolutePanY: vpt[5],
        };
      },

      setPosition(settings: PositionSettings) {
        setPositionSettings.call(this, settings);

        this.setCanvasPanZoom(this.positionSettings.x, this.positionSettings.y, this.positionSettings.scale);
        this.requestRenderAll();
      },

      requestAbsolutePan(point: fabric.Point) {
        const settings: PositionSettings = {
          scale: this.positionSettings.scale,
          x: -point.x,
          y: -point.y,
        };
        this.requestSetPosition(settings);
      },

      requestRelativePan(point: fabric.Point) {
        const absX = -point.x - this.positionSettings.x;
        const absY = -point.y - this.positionSettings.y;
        return this.requestAbsolutePan(new fabric.Point(absX, absY));
      },

      requestSetZoom(value: number) {
        this.requestZoomToPoint(new fabric.Point(0, 0), value);
      },

      requestZoomToPoint(point: fabric.Point, value: number) {
        const before = point;

        const vpt = this.viewportTransform.slice(0); //TODO: BUG: use positionSettings not vpt
        point = fabric.util.transformPoint(point, fabric.util.invertTransform(this.viewportTransform));
        vpt[0] = value;
        vpt[3] = value;
        const after = fabric.util.transformPoint(point, vpt);

        const settings: PositionSettings = {
          scale: value,
          x: vpt[4] + before.x - after.x,
          y: vpt[5] + before.y - after.y,
        };

        this.requestSetPosition(settings);
      },

      requestSetPosition(settings) {
        if (!renderSettings.useCaching) {
          this.setPosition(settings);
          return;
        }

        setPositionSettings.call(this, settings);

        this.requestUpdatePanZoomAndRenderAllCache();
        this.requestRenderAllFromCache();
      },

      renderAllFromCache() {
        if (!this.allCache || this.allCache.dirty) {
          this.buildAllCache();
        }

        const x = this.positionSettings.x - this.allCache.x;
        const y = this.positionSettings.y - this.allCache.y;
        const scale = this.positionSettings.scale / this.allCache.scale;
        const width = this.allCache.imageData.width;
        const height = this.allCache.imageData.height;

        const ctx = this.contextContainer;

        ctx.clearRect(0, 0, this.allCache.imageData.width, this.allCache.imageData.height);

        if (scale === 1) {
          ctx.putImageData(this.allCache.imageData, x, y, 0, 0, width, height);
        } else {
          //TODO: render cache with different scale
        }
      },

      buildAllCache() {
        const ctx = this.contextContainer;
        const imageData = ctx.getImageData(0, 0, this.width, this.height);

        const panZoomValues = this.getCanvasPanZoom();
        this.allCache = {
          dirty: false,
          imageData,
          scale: panZoomValues.zoomValue,
          x: panZoomValues.absolutePanX,
          y: panZoomValues.absolutePanY,
        };
      },

      requestRenderAllFromCache() {
        if (this.isRendering) {
          return;
        }

        this.isRendering = fabric.util.requestAnimFrame(() => {
          if (renderSettings.skipCache) {
            const ctx = this.contextContainer;
            this.clearContext(ctx);
          } else {
            this.renderAllFromCache();
          }
          this.isRendering = 0;
        });
      },

      requestUpdatePanZoomAndRenderAllCache() {
        if (this._skipTargetFind === undefined) {
          this._skipTargetFind = this.skipTargetFind;
        }
        this.skipTargetFind = true;

        if (this.isUpdatingRenderAllCache) {
          if (renderSettings.keepCaching) {
            clearTimeout(this.isUpdatingRenderAllCache);
          } else {
            return;
          }
        }

        this.isUpdatingRenderAllCache = (setTimeout(() => {
          this.cancelRequestedRender(true);
          if (this.allCache) {
            this.allCache.dirty = true;
          }

          this.isRendering = fabric.util.requestAnimFrame(() => {
            this.setCanvasPanZoom(this.positionSettings.x, this.positionSettings.y, this.positionSettings.scale);
            this.renderAll();
          });

          // resetting variables in separately requested anim frame in case this.isRendering is cancelled
          fabric.util.requestAnimFrame(() => {
            this.skipTargetFind = this._skipTargetFind;
            this._skipTargetFind = undefined;

            this.isRendering = 0;

            // clearing timeout in case an additional (and redundant) one was requested before animation frame finished
            clearTimeout(this.isUpdatingRenderAllCache);
            this.isUpdatingRenderAllCache = 0;
          });
        }, renderSettings.cacheMs || 500) as any) as number;
      },

      _shouldClearSelection(e: Event, target: fabric.Object) {
        if (this._isSelectionKeyPressed(e)) {
          return false;
        }

        return this.callSuper('_shouldClearSelection', e, target);
      },
    };

    function setPositionSettings(settings: PositionSettings) {
      this.positionSettings = {
        scale: settings.scale,
        x: settings.x,
        y: settings.y,
      };
    }

    fabric.AnnotationCanvas = fabric.util.createClass(fabric.Canvas, extension);
  }
}

declare global {
  namespace fabric {
    class AnnotationCanvas extends fabric.Canvas {
      constructor(canvasId: string, canvasOptions?: ICanvasOptions);
      isUpdatingRenderAllCache: number;
      positionSettings: PositionSettings;
      allCache: {
        dirty: boolean;
        x: number;
        y: number;
        scale: number;
        imageData: ImageData;
      };
      contextContainer: CanvasRenderingContext2D;
      isRendering: number;
      _skipTargetFind: boolean;
      initialize(this: AnnotationCanvas, canvasId: string, canvasOptions?: ICanvasOptions);
      /**
       * Function used to search inside objects an object that contains pointer in bounding
       * box or that contains pointerOnCanvas when painted.
       * @param possibleTarget objects to look into
       * @param pointer x,y object of point coordinates we want to check.
       * @return true if target contains pointer, false otherwise
       */
      searchPossibleTarget(this: AnnotationCanvas, possibleTarget: fabric.Object, pointer: { x: number; y: number });
      cancelRequestedRender(this: AnnotationCanvas, force?: boolean);
      /**
       * Updates canvas' viewport transform with given zoom value and absolute pan coords.
       * @param absolutePanX x coord to move to
       * @param absolutePanY y coord to move to
       * @param zoomValue value to zoom to (less than 1 zooms out)
       * @note This is possibly an expensive call: setting the viewport transform will update coordinates for all canvas objects.
       */
      setCanvasPanZoom(this: AnnotationCanvas, absolutePanX: number, absolutePanY: number, zoomValue: number);
      getCanvasPanZoom(
        this: AnnotationCanvas
      ): {
        zoomValue: number;
        absolutePanX: number;
        absolutePanY: number;
      };
      buildAllCache(this: AnnotationCanvas);
      renderAllFromCache(this: AnnotationCanvas);
      requestAbsolutePan(this: AnnotationCanvas, point: fabric.Point);
      requestRelativePan(this: AnnotationCanvas, point: fabric.Point);
      requestRenderAllFromCache(this: AnnotationCanvas);
      requestSetPosition(this: AnnotationCanvas, settings: PositionSettings);
      requestSetZoom(this: AnnotationCanvas, value: number);
      requestUpdatePanZoomAndRenderAllCache(this: AnnotationCanvas);
      requestZoomToPoint(this: AnnotationCanvas, point: fabric.Point, value: number);
      setPosition(this: AnnotationCanvas, settings: PositionSettings);
      _shouldClearSelection(this: AnnotationCanvas, e: Event, target: fabric.Object);
      callSuper(method: string);
      callSuper(method: string, e: Event, target: fabric.Object);
      _isSelectionKeyPressed(e: Event);
    }
  }
}

export type PositionSettings = {
  scale: number;
  x: number;
  y: number;
};
