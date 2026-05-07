import { Injectable, NgZone } from '@angular/core';
import { PNG_CONVERSION_DPI, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { PdfLoader, RenderViewport } from '@hcworkspace/shared/utilities/pdf';
import { fabric } from 'fabric';
import { isEqual } from 'lodash';
import { Observable, Subject, combineLatest, firstValueFrom, of } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { FabricPdfRenderer } from '../pdf/fabric-pdf-renderer';
import { RequestUtils } from '../utils/request-utils';

export const DEFAULT_RENDER_REQUEST_TAG = 'CanvasBackgroundManager.render.default';
export const PDF_RENDER_REQUEST_TAG = 'CanvasBackgroundManager.render.pdf';

@Injectable({
  providedIn: 'root',
})
export class CanvasBackgroundManager {
  private loadedBackgroundSource: BackgroundSource;

  private cancelPreviousRender$ = new Subject<void>();

  private renderDefaultFunc: () => Promise<void>;
  private renderPdfFuncGenerator: (viewport: RenderViewport) => () => Promise<void>;

  preferredRenderingMode$: Observable<'pdf' | 'default'>;

  viewport$: Observable<RenderViewport>;

  afterDefaultImageLoadedCallback$: Observable<(image: fabric.Image) => void>;

  constructor(
    private ngZone: NgZone,
    private fabricPdfRenderer: FabricPdfRenderer,
    private pdfLoader: PdfLoader,
    private requestUtils: RequestUtils,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    this.reset();
  }

  reset() {
    this.loadedBackgroundSource = { rotation: 0 };
    this.preferredRenderingMode$ = of('default');
    this.viewport$ = of({
      scale: 1,
      left: 0,
      top: 0,
      width: 1,
      height: 1,
      origin: 'center',
      xOrientation: 'right-to-left',
      yOrientation: 'bottom-to-top',
    });
    this.afterDefaultImageLoadedCallback$ = of(() => {});
    this.cancelPreviousRender$.next();
  }

  async loadBackground(source: BackgroundSource): Promise<boolean> {
    if (!this.isBackgroundSourceDifferent(source, this.loadedBackgroundSource)) {
      await this.requestUtils.waitHonorMostRecent(DEFAULT_RENDER_REQUEST_TAG);
      return false;
    }

    this.loadedBackgroundSource = source;

    this.cancelPreviousRender$.next();
    (ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image)?.dispose();
    ActiveCanvas.backgroundCanvas.clear();

    if (source.pdfPath && this.pdfLoader.isSupported) {
      this.sharedGraphicalTakeoffFacade.setDpi(PNG_CONVERSION_DPI);

      this.setRenderPngAsDefaultFunc(source);

      // V2 of the pdf rendered does not (yet) support rotations and transformations, so we need to fallback to the old renderer
      if (source.transformMatrix || source.rotation) {
        this.setRenderPdfFuncV1(source);
      } else {
        const viewport = await firstValueFrom(this.viewport$);

        this.setRenderPdfFuncV2(source, viewport);
      }

      await this.requestUtils.honorMostRecent(DEFAULT_RENDER_REQUEST_TAG, this.renderDefaultFunc);

      if (this.loadedBackgroundSource !== source) {
        return false;
      }

      this.applyPdfRenderingModeUntil(this.cancelPreviousRender$);
      this.applyDefaultRenderingModeUntil(this.cancelPreviousRender$);
    } else {
      if (source.svgPath) {
        this.setRenderSvgAsDefaultFunc(source);
        this.sharedGraphicalTakeoffFacade.setDpi(Config.SVG_IMAGE_DPI);
      } else {
        this.setRenderPngAsDefaultFunc(source);
        this.sharedGraphicalTakeoffFacade.setDpi(PNG_CONVERSION_DPI);
      }

      this.resetRenderPdfFunc();

      await this.requestUtils.honorMostRecent(DEFAULT_RENDER_REQUEST_TAG, this.renderDefaultFunc);

      if (this.loadedBackgroundSource !== source) {
        return false;
      }

      this.applyDefaultRenderingModeUntil(this.cancelPreviousRender$);
    }

    return true;
  }

  private setRenderPngAsDefaultFunc(source: BackgroundSource) {
    this.renderDefaultFunc = async () => {
      await this.setBackgroundFromUrl(source.pngPath, source.transformMatrix, source.rotation);
    };
  }

  private setRenderSvgAsDefaultFunc(source: BackgroundSource) {
    this.renderDefaultFunc = async () => {
      await this.setBackgroundFromUrl(source.svgPath, source.transformMatrix, source.rotation);
    };
  }

  private setRenderPdfFuncV1(source: BackgroundSource) {
    const pdfImagePromise = this.generatePdfImageV1(source);

    this.renderPdfFuncGenerator = () => {
      return async () => {
        const pdfImage = await pdfImagePromise;
        if (pdfImage) {
          ActiveCanvas.removeImageObjectsFromBackgroundCanvas();
          ActiveCanvas.addImageToBackgroundCanvas(pdfImage);
          ActiveCanvas.backgroundCanvas.sendToBack(pdfImage);
          pdfImage.setCoords();
        }
      };
    };
  }

  private generatePdfImageV1(source: BackgroundSource) {
    // running outside Angular for improved performance (UI update is not necessary here)
    return this.ngZone.runOutsideAngular(async () => {
      // attempting to use same DPI as PNG conversions so annotations have the correct position
      const pdfImage = await this.fabricPdfRenderer.renderPdfV1(source.pdfPath, PNG_CONVERSION_DPI);

      if (pdfImage) {
        // `applyImageOptions` applies transform relative to the existing image scale, so we
        // must only call it once (doing so before setting background image, which can happen
        // multiple times with the same `pdfImage` instance)
        ActiveCanvas.applyImageOptions(pdfImage, source.transformMatrix, source.rotation);
      }

      return pdfImage;
    });
  }

  private setRenderPdfFuncV2(source: BackgroundSource, initialViewport: RenderViewport) {
    let lastViewport = initialViewport;
    let pdfImagePromise = this.generatePdfImageV2(source, lastViewport);

    this.renderPdfFuncGenerator = (viewport) => {
      if (!isEqual(lastViewport, viewport)) {
        pdfImagePromise = this.generatePdfImageV2(source, viewport);
        lastViewport = viewport;
      }
      return async () => {
        const pdfImage = await pdfImagePromise;
        if (pdfImage) {
          ActiveCanvas.removeImageObjectsFromBackgroundCanvas();
          ActiveCanvas.addImageToBackgroundCanvas(pdfImage);
          ActiveCanvas.backgroundCanvas.sendToBack(pdfImage);
          pdfImage.setCoords();
        }
      };
    };
  }

  private generatePdfImageV2(source: BackgroundSource, viewport: RenderViewport) {
    // running outside Angular for improved performance (UI update is not necessary here)
    return this.ngZone.runOutsideAngular(async () => {
      // attempting to use same DPI as PNG conversions so annotations have the correct position
      const pdfImage = await this.fabricPdfRenderer.renderPdfV2(source.pdfPath, PNG_CONVERSION_DPI, viewport);

      if (pdfImage) {
        pdfImage.originX = 'left';
        pdfImage.left = -(viewport.left - Config.DEFAULT_CENTER_LEFT * viewport.scale) / viewport.scale;
        pdfImage.originY = 'top';
        pdfImage.top = -(viewport.top - Config.DEFAULT_CENTER_TOP * viewport.scale) / viewport.scale;
      }

      return pdfImage;
    });
  }

  private resetRenderPdfFunc() {
    this.renderPdfFuncGenerator = undefined;
  }

  private async applyPdfRenderingModeUntil($cancellation: Observable<void>) {
    combineLatest([this.preferredRenderingMode$, this.viewport$])
      .pipe(takeUntil($cancellation), debounceTime(50))
      .subscribe(async ([preferredRenderingMode, viewport]) => {
        if (preferredRenderingMode === 'pdf') {
          this.requestUtils.honorMostRecent(PDF_RENDER_REQUEST_TAG, this.renderPdfFuncGenerator(viewport)).then(() => {
            ActiveCanvas.backgroundCanvas.requestRenderAll();
          });
        } else {
          ActiveCanvas.removeImageObjectsFromBackgroundCanvas();
        }
      });
  }

  private async applyDefaultRenderingModeUntil($cancellation: Observable<void>) {
    this.afterDefaultImageLoadedCallback$
      .pipe(takeUntil($cancellation), debounceTime(50))
      .subscribe(async (afterDefaultImageLoadedCallback) => {
        this.requestUtils.honorMostRecent(DEFAULT_RENDER_REQUEST_TAG, this.renderDefaultFunc).then(() => {
          afterDefaultImageLoadedCallback(ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image);
          ActiveCanvas.backgroundCanvas.requestRenderAll();
        });
      });
  }

  private async setBackgroundFromUrl(imageUrl: string, transformMatrix: TransformMatrix, angle: number) {
    const backgroundImage = await ActiveCanvas.setBackgroundImageAsync(imageUrl, { crossOrigin: 'anonymous' });
    ActiveCanvas.applyImageOptions(backgroundImage, transformMatrix, angle);
  }

  private isBackgroundSourceDifferent(backgroundSource: BackgroundSource, otherSource: BackgroundSource) {
    return (
      backgroundSource.pdfPath !== otherSource.pdfPath ||
      backgroundSource.pngPath !== otherSource.pngPath ||
      backgroundSource.svgPath !== otherSource.svgPath ||
      backgroundSource.rotation !== otherSource.rotation ||
      backgroundSource.transformMatrix?.a !== otherSource.transformMatrix?.a ||
      backgroundSource.transformMatrix?.b !== otherSource.transformMatrix?.b ||
      backgroundSource.transformMatrix?.c !== otherSource.transformMatrix?.c ||
      backgroundSource.transformMatrix?.d !== otherSource.transformMatrix?.d ||
      backgroundSource.transformMatrix?.tx !== otherSource.transformMatrix?.tx ||
      backgroundSource.transformMatrix?.ty !== otherSource.transformMatrix?.ty
    );
  }
}

interface BackgroundSource {
  pdfPath?: string;
  pngPath?: string;
  svgPath?: string;
  rotation: number;
  transformMatrix?: TransformMatrix;
}
