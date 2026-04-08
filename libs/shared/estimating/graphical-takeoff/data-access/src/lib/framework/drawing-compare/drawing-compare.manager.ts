import { inject, Injectable } from '@angular/core';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { fabric } from 'fabric';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import ActiveCanvas from '../+state/active-canvas';
import { DrawingCompareProcessor } from '../core/drawing-compare.processor';
import { KeyboardEventsHandler } from '../events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from '../events/manual-align-keyboard-events.handler';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareManager {
  private readonly drawingCompareProcessor = inject(DrawingCompareProcessor);
  private readonly keyboardEventsHandler = inject(KeyboardEventsHandler);
  private readonly manualAlignKeyboardEventsHandler = inject(ManualAlignKeyboardEventsHandler);
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);

  private readonly ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY = 1.0;
  private readonly OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY = 1.0;

  private readonly manualAlignTransformSubject$ = new BehaviorSubject<{
    offsetX: number;
    offsetY: number;
    rotation: number;
    width: number;
    height: number;
  } | null>(null);
  readonly manualAlignTransform$ = this.manualAlignTransformSubject$.asObservable();

  private manualAlignInitialTransform: number[] | null = null;
  private manualAlignImage: fabric.Image | null = null;

  async setCanvasBackgroundColor(color: string): Promise<void> {
    await new Promise<void>((resolve) => {
      this.sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized(async () => {
        await ActiveCanvas.setCanvasBackgroundColor(color);
        resolve();
      });
    });
  }

  async setOverlayImage(options: {
    overlayDrawingPath: string;
    overlayMatrix?: TransformMatrix;
    invertOverlayMatrix: boolean;
    overlayColor?: string;
    activeColor?: string;
    overlayOpacity?: number;
    activeOpacity?: number;
    overlayRotation?: number;
  }): Promise<void> {
    const overlayMatrix = options.invertOverlayMatrix
      ? ActiveCanvas.invertTransformMatrix(options.overlayMatrix)
      : options.overlayMatrix;

    ActiveCanvas.backgroundCanvas.overlayImage?.dispose();
    await ActiveCanvas.setOverlayImageAsync(options.overlayDrawingPath, {
      crossOrigin: 'anonymous',
      globalCompositeOperation: 'multiply',
    });

    const activeImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    if (activeImage) {
      activeImage.opacity = options.activeOpacity ?? this.ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY;
      if (options.activeColor) {
        ActiveCanvas.applyColorToImage(activeImage, options.activeColor);
      } else {
        ActiveCanvas.removeImageColorFilters(activeImage);
      }
    }

    const overlayImage = ActiveCanvas.backgroundCanvas.overlayImage as fabric.Image;
    if (activeImage && overlayImage) {
      ActiveCanvas.setCanvasTextureSize([activeImage, overlayImage]);
    }

    ActiveCanvas.applyOverlayImageOptions(
      overlayMatrix,
      options.overlayRotation || 0,
      options.overlayColor,
      options.overlayOpacity ?? this.OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY
    );

    ActiveCanvas.requestRenderAll();
  }

  removeOverlayImage(): void {
    if (ActiveCanvas.backgroundCanvas?.overlayImage) {
      ActiveCanvas.backgroundCanvas.overlayImage.dispose();
      ActiveCanvas.backgroundCanvas.overlayImage = null;
    }
    const activeImage = ActiveCanvas.backgroundCanvas?.backgroundImage as fabric.Image;
    if (activeImage) {
      ActiveCanvas.removeImageColorFilters(activeImage);
    }

    ActiveCanvas.backgroundCanvas?.requestRenderAll();
    ActiveCanvas.canvas?.requestRenderAll();
    ActiveCanvas.foregroundCanvas?.requestRenderAll();
  }

  setBackgroundImageColor(color: string): void {
    const activeImage = ActiveCanvas.backgroundCanvas?.backgroundImage as fabric.Image;
    if (!activeImage) {
      return;
    }
    ActiveCanvas.removeImageColorFilters(activeImage);
    ActiveCanvas.applyColorToImage(activeImage, color);
    ActiveCanvas.requestRenderAll();
  }

  async addManualAlignImageToCanvas(
    imagePath: string,
    revisedImageBackgroundColor?: string,
    originalImageBackgroundColor?: string
  ): Promise<void> {
    const [overlayImage, activeImage] = await Promise.all([
      this.drawingCompareProcessor.getManualAlignImage(imagePath),
      this.waitForBackgroundImage(),
    ]);

    ActiveCanvas.canvas.add(overlayImage);
    ActiveCanvas.canvas.controlsAboveOverlay = true;

    ActiveCanvas.setCanvasTextureSize(activeImage ? [activeImage, overlayImage] : [overlayImage]);
    ActiveCanvas.applyColorToImage(overlayImage, revisedImageBackgroundColor);

    if (activeImage) {
      ActiveCanvas.removeImageColorFilters(activeImage);
      if (originalImageBackgroundColor) {
        ActiveCanvas.applyColorToImage(activeImage, originalImageBackgroundColor);
      }
    }

    overlayImage.bringToFront();
    overlayImage.setCoords();

    this.manualAlignInitialTransform = overlayImage.calcTransformMatrix();
    this.manualAlignImage = overlayImage;
    ActiveCanvas.canvas.setActiveObject(overlayImage);
    this.manualAlignKeyboardEventsHandler.bind();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);

    this.bindManualAlignTransformEvents();
    this.emitManualAlignTransform();

    this.sharedGraphicalTakeoffFacade.calculateCanvasViewPort();

    if (!activeImage || overlayImage.width > activeImage.width) {
      ActiveCanvas.fitImageToViewport(overlayImage);
    } else {
      ActiveCanvas.fitImageToViewport(activeImage);
    }

    ActiveCanvas.canvas.requestRenderAll();
  }

  removeManualAlignImage(): void {
    this.manualAlignKeyboardEventsHandler.unbind();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(false);
    if (this.manualAlignImage) {
      ActiveCanvas.canvas.off('object:moving', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.off('object:rotating', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.off('object:scaling', this.onManualAlignImageTransformed);
      ActiveCanvas.canvas.remove(this.manualAlignImage);
      this.manualAlignImage.dispose();
      this.manualAlignImage = null;
    }

    this.manualAlignInitialTransform = null;
    this.manualAlignTransformSubject$.next(null);

    const activeImage = ActiveCanvas.backgroundCanvas?.backgroundImage as fabric.Image;
    if (activeImage) {
      ActiveCanvas.removeImageColorFilters(activeImage);
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  adjustViewportForPanel(panelWidth: number, zoomFactor = 0.8): void {
    const canvas = ActiveCanvas.backgroundCanvas;
    if (!canvas) {
      return;
    }

    const currentZoom = canvas.getZoom();
    const centerX = canvas.getWidth() / 2;
    const centerY = canvas.getHeight() / 2;

    ActiveCanvas.zoomToPoint(new fabric.Point(centerX, centerY), currentZoom * zoomFactor);
    ActiveCanvas.relativePan(new fabric.Point(panelWidth / 2, 0));
  }

  fitAndCenterImage(): void {
    ActiveCanvas.fitToViewport();
  }

  computeManualAlignTransformMatrix(): TransformMatrix {
    const identity: TransformMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    const target = this.manualAlignImage;
    if (!this.manualAlignInitialTransform || !target) {
      return identity;
    }

    const currentMatrix = target.calcTransformMatrix();
    const invertedInitial = fabric.util.invertTransform(
      this.manualAlignInitialTransform as [number, number, number, number, number, number]
    );
    const delta = fabric.util.multiplyTransformMatrices(
      invertedInitial,
      currentMatrix as [number, number, number, number, number, number]
    );
    const [a, b, c, d, tx, ty] = delta;
    return { a, b, c, d, tx, ty };
  }

  setManualAlignImageDimensions(newWidth: number, newHeight: number): void {
    const img = this.manualAlignImage;
    if (!img || !img.width || !img.height) {
      return;
    }

    img.scaleX = newWidth / img.width;
    img.scaleY = newHeight / img.height;
    img.setCoords();

    this.emitManualAlignTransform();
    ActiveCanvas.canvas.requestRenderAll();
  }

  setManualAlignImageRotation(newRotation: number): void {
    const img = this.manualAlignImage;
    if (!img) {
      return;
    }

    img.angle = this.normalizeManualAlignRotation(newRotation);
    img.setCoords();

    this.emitManualAlignTransform();
    ActiveCanvas.canvas.requestRenderAll();
  }

  private readonly onManualAlignImageTransformed = () => this.emitManualAlignTransform();

  private bindManualAlignTransformEvents(): void {
    ActiveCanvas.canvas.on('object:moving', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:rotating', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:scaling', this.onManualAlignImageTransformed);
  }

  private emitManualAlignTransform(): void {
    const img = this.manualAlignImage;
    if (!img) {
      return;
    }

    const canvas = ActiveCanvas.backgroundCanvas;
    const centerX = canvas ? canvas.getWidth() / 2 : 0;
    const centerY = canvas ? canvas.getHeight() / 2 : 0;

    this.manualAlignTransformSubject$.next({
      offsetX: Math.round(img.left - centerX),
      offsetY: Math.round(img.top - centerY),
      rotation: this.normalizeManualAlignRotation(img.angle ?? 0),
      width: Math.round(img.width * (img.scaleX ?? 1)),
      height: Math.round(img.height * (img.scaleY ?? 1)),
    });
  }

  private normalizeManualAlignRotation(rotation: number): number {
    const normalized = Math.round(rotation) % 360;
    return Object.is(normalized, -0) ? 0 : normalized;
  }

  private async waitForBackgroundImage(): Promise<fabric.Image | null> {
    await firstValueFrom(
      this.sharedGraphicalTakeoffFacade.loadedDrawingId$.pipe(filter((id) => !!id))
    );
    return (ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image) ?? null;
  }
}
