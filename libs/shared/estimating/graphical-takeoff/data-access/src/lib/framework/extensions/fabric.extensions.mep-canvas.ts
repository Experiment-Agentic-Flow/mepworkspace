import { Injectable, OnDestroy } from '@angular/core';
import { CanvasRenderSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FabricObject, FabricObjectWith } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FabricExtensionsMepCanvas implements OnDestroy {
  private renderSettings: CanvasRenderSettings = {
    useCaching: false,
    isSkip: false,
    isKeepCaching: false,
    cacheDuration: 500,
  };

  private readonly unsubscribe = new Subject<void>();

  constructor(stateService: StateService) {
    stateService.renderSettings$.pipe(takeUntil(this.unsubscribe)).subscribe((renderSettings) => {
      Object.assign(this.renderSettings, renderSettings);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  initialize(force = false) {
    if (!force && fabric.MepCanvas) {
      return;
    }

    const renderSettings = this.renderSettings;

    const extension: Partial<fabric.MepCanvas> = {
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
          if (renderSettings.isSkip) {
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
          if (renderSettings.isKeepCaching) {
            clearTimeout(this.isUpdatingRenderAllCache);
          } else {
            return;
          }
        }

        this.isUpdatingRenderAllCache = setTimeout(() => {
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
        }, renderSettings.cacheDuration || 500) as any as number;
      },

      _shouldClearSelection(e: Event, target: fabric.Object) {
        if (this._isSelectionKeyPressed(e)) {
          return false;
        }

        return this.callSuper('_shouldClearSelection', e, target);
      },

      cancelSelection() {
        this['_groupSelector'] = null;
      },
    };

    function setPositionSettings(settings: PositionSettings) {
      this.positionSettings = {
        scale: settings.scale,
        x: settings.x,
        y: settings.y,
      };
    }

    fabric.MepCanvas = fabric.util.createClass(fabric.Canvas, extension);
  }
}

export type PositionSettings = {
  scale: number;
  x: number;
  y: number;
};
