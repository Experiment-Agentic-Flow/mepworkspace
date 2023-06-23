import { Injectable, NgZone } from '@angular/core';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { fabric } from 'fabric';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import { PdfLoader } from '../utils/pdf-loader';
import { PdfManager } from '../utils/pdf-manager';
import { RequestUtils } from '../utils/request-utils';

export const RENDER_REQUEST_TAG = 'CanvasBackgroundManager.render';

@Injectable({
  providedIn: 'root',
})
export class CanvasBackgroundManager {
  private loadedBackgroundSource: BackgroundSource;

  private cancelPreviousRender$ = new Subject<void>();

  private renderDefaultFunc: () => Promise<void>;
  private renderPdfFunc: () => Promise<void>;

  private static dpi = 96;

  static getDpi() {
    return this.dpi;
  }

  preferredRenderingMode$: Observable<'pdf' | 'default'>;

  afterImageLoadedCallback$: Observable<(image: fabric.Image) => void>;

  constructor(
    private ngZone: NgZone,
    private pdfLoader: PdfLoader,
    private pdfManager: PdfManager,
    private requestUtils: RequestUtils
  ) {
    this.reset();
  }

  reset() {
    this.loadedBackgroundSource = { rotation: 0 };
    this.preferredRenderingMode$ = of('default');
    this.afterImageLoadedCallback$ = of(() => {});
    this.cancelPreviousRender$.next();
  }

  async loadBackground(source: BackgroundSource): Promise<boolean> {
    if (!this.isBackgroundSourceDifferent(source, this.loadedBackgroundSource)) {
      return false;
    }

    this.loadedBackgroundSource = source;

    this.cancelPreviousRender$.next();
    (ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image)?.dispose();
    ActiveCanvas.backgroundCanvas.clear();

    if (source.pdfPath && this.pdfManager.canLoadPdfFileOnCanvas()) {
      CanvasBackgroundManager.dpi = Config.PNG_IMAGE_DPI;

      this.setRenderPngAsDefaultFunc(source);
      this.setRenderPdfFunc(source);

      await this.requestUtils.honorMostRecent(RENDER_REQUEST_TAG, this.renderDefaultFunc);

      if (this.loadedBackgroundSource !== source) {
        return false;
      }

      this.applyPreferredRenderingModeUntil(this.cancelPreviousRender$);
    } else {
      if (source.svgPath) {
        this.setRenderSvgAsDefaultFunc(source);
        CanvasBackgroundManager.dpi = Config.SVG_IMAGE_DPI;
      } else {
        this.setRenderPngAsDefaultFunc(source);
        CanvasBackgroundManager.dpi = Config.PNG_IMAGE_DPI;
      }

      this.resetRenderPdfFunc();

      await this.requestUtils.honorMostRecent(RENDER_REQUEST_TAG, this.renderDefaultFunc);

      if (this.loadedBackgroundSource !== source) {
        return false;
      }

      this.applyPreferredRenderingModeUntil(this.cancelPreviousRender$);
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

  private setRenderPdfFunc(source: BackgroundSource) {
    // running outside Angular for improved performance (UI update is not necessary here)
    const pdfImagePromise = this.ngZone.runOutsideAngular(async () => {
      // attempting to use same DPI as PNG conversions so annotations have the correct position
      const pdfImage = await this.pdfLoader.loadPdf(source.pdfPath, Config.PNG_IMAGE_DPI);

      // `applyImageOptions` applies transform relative to the existing image scale, so we
      // must only call it once (doing so before setting background image, which can happen
      // multiple times with the same `pdfImage` instance)
      ActiveCanvas.applyImageOptions(pdfImage, source.transformMatrix, source.rotation);

      return pdfImage;
    });

    this.renderPdfFunc = async () => {
      const pdfImage = await pdfImagePromise;
      if (pdfImage) {
        await ActiveCanvas.setBackgroundImageAsync(pdfImage);
      }
    };
  }

  private resetRenderPdfFunc() {
    this.renderPdfFunc = undefined;
  }

  private async applyPreferredRenderingModeUntil($cancellation: Observable<void>) {
    combineLatest([this.preferredRenderingMode$, this.afterImageLoadedCallback$])
      .pipe(takeUntil($cancellation), debounceTime(50))
      .subscribe(async ([preferredRenderingMode, afterImageLoadedCallback]) => {
        const renderFunc =
          preferredRenderingMode === 'pdf' && this.renderPdfFunc ? this.renderPdfFunc : this.renderDefaultFunc;

        this.requestUtils.honorMostRecent(RENDER_REQUEST_TAG, renderFunc).then(() => {
          afterImageLoadedCallback(ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image);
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
