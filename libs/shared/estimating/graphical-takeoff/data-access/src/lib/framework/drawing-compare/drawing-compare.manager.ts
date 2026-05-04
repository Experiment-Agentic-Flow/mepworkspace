import { inject, Injectable } from "@angular/core";
import { fabric } from 'fabric';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { distinctUntilChanged, filter, map } from 'rxjs/operators';
import ActiveCanvas from '../+state/active-canvas';
import { TransformMatrix } from "@hcworkspace/shared/estimating/drawings/model";
import { KeyboardEventsHandler } from '../events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from '../events/manual-align-keyboard-events.handler';
import { SharedGraphicalTakeoffFacade } from "../../+state/shared-graphical-takeoff.facade";
import { DrawingCompareProcessor } from '../core/drawing-compare.processor';

@Injectable({
  providedIn: 'root',
})
export class DrawingCompareManager {
  private readonly manualAlignKeyboardEventsHandler = inject(ManualAlignKeyboardEventsHandler);
  private readonly keyboardEventsHandler = inject(KeyboardEventsHandler);
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);
  private readonly drawingCompareProcessor = inject(DrawingCompareProcessor);

  private readonly activeOverlayColorSubject$ = new BehaviorSubject<string | null>(null);
  readonly activeOverlayColor$ = this.activeOverlayColorSubject$.asObservable();

  private readonly manualAlignTransformSubject$ = new BehaviorSubject<{ offsetX: number; offsetY: number; rotation: number; width: number; height: number } | null>(null);
  /** Emits the manual-align overlay image's offset, rotation and dimensions relative to the canvas centre. Null when not in manual align mode. */
  readonly manualAlignTransform$ = this.manualAlignTransformSubject$.asObservable();

  setManualAlignTransform(value: { offsetX: number; offsetY: number; rotation: number; width: number; height: number } | null): void {
    this.manualAlignTransformSubject$.next(value);
  }

  manualAlignImage: fabric.Image | null = null;
  manualAlignInitialTransform: number[] | null = null;

  private readonly onManualAlignImageTransformed = () => this.emitManualAlignTransform();

  bindManualAlignKeyboardEvents(): void {
    this.manualAlignKeyboardEventsHandler.bind();
    this.keyboardEventsHandler.toggleListeningToKeyboardEvents(true);
  }

  bindManualAlignTransformEvents(): void {
    ActiveCanvas.canvas.on('object:moving', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:rotating', this.onManualAlignImageTransformed);
    ActiveCanvas.canvas.on('object:scaling', this.onManualAlignImageTransformed);
  }

  emitManualAlignTransform(): void {
    const img = this.manualAlignImage;
    if (!img) {
      return;
    }
    const canvas = ActiveCanvas.backgroundCanvas;
    const centerX = canvas ? canvas.getWidth() / 2 : 0;
    const centerY = canvas ? canvas.getHeight() / 2 : 0;
    this.setManualAlignTransform({
      offsetX: Math.round(img.left - centerX),
      offsetY: Math.round(img.top - centerY),
      rotation: this.normalizeManualAlignRotation(img.angle ?? 0),
      width: Math.round(img.width * (img.scaleX ?? 1)),
      height: Math.round(img.height * (img.scaleY ?? 1)),
    });
  }

  normalizeManualAlignRotation(rotation: number): number {
    const normalized = Math.round(rotation) % 360;
    return Object.is(normalized, -0) ? 0 : normalized;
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
    this.setManualAlignTransform(null);
    this.setActiveOverlayColor(null);
    ActiveCanvas.canvas.requestRenderAll();
  }

  private readonly ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY = 1.0;
  private readonly OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY = 1.0;

  readonly backgroundFilterFunc$: Observable<(image: fabric.Image) => void> =
    this.activeOverlayColor$.pipe(
      distinctUntilChanged(),
      map((overlayColor) =>
        overlayColor
          ? (image: fabric.Image) => {
              ActiveCanvas.removeImageColorFilters(image);
              ActiveCanvas.applyColorToImage(image, overlayColor);
            }
          : (image: fabric.Image) => {
              ActiveCanvas.removeImageColorFilters(image);
            }
      )
    );

  setActiveOverlayColor(color: string | null | undefined): void {
    this.activeOverlayColorSubject$.next(color);
  }

  async setCanvasBackgroundColor(color: string) {
    await new Promise<void>((resolve) => {
      this.sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized(async () => {
        await ActiveCanvas.setCanvasBackgroundColor(color);
        resolve();
      });
    });
  }

  fitAndCenterImage(): void {
    ActiveCanvas.fitToViewport();
  }

  /**
     * Zooms out slightly and pans the viewport so the image is centered in the space
     * to the right of a floating panel (e.g. the overlay controls panel in drawing compare).
     *
     * @param panelWidth Total pixel width of the panel (including any margin) that overlaps the left side of the canvas.
     * @param zoomFactor Fraction to multiply the current fit-zoom by (e.g. 0.80 = zoom out 20%). Defaults to 0.80.
     */
    adjustViewportForPanel(panelWidth: number, zoomFactor = 0.80): void {
      const canvas = ActiveCanvas.backgroundCanvas;
      if (!canvas) {
        return;
      }
  
      const currentZoom = canvas.getZoom();
      const centerX = canvas.getWidth() / 2;
      const centerY = canvas.getHeight() / 2;
  
      // Zoom out from the canvas center so the image shrinks symmetrically, revealing the background around it.
      ActiveCanvas.zoomToPoint(new fabric.Point(centerX, centerY), currentZoom * zoomFactor);
  
      // Shift the image to the right so it is centered in the space that is not covered by the panel.
      ActiveCanvas.relativePan(new fabric.Point(panelWidth / 2, 0));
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
  }) {
    const overlayMatrix = options.invertOverlayMatrix
      ? ActiveCanvas.invertTransformMatrix(options.overlayMatrix)
      : options.overlayMatrix;

    ActiveCanvas.backgroundCanvas.overlayImage?.dispose();
    // if setOverlayImageAsync rejects, then setOverlayImage rejects, and is the
    // responsibility of the caller to catch the error
    await ActiveCanvas.setOverlayImageAsync(options.overlayDrawingPath, {
      crossOrigin: 'anonymous',
      globalCompositeOperation: 'multiply',
    });

    const activeImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    activeImage.opacity = options.activeOpacity ?? this.ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY;
    const overlayImage = ActiveCanvas.backgroundCanvas.overlayImage as fabric.Image;
    ActiveCanvas.setCanvasTextureSize([activeImage, overlayImage]);

    ActiveCanvas.applyOverlayImageOptions(
      overlayMatrix,
      options.overlayRotation || 0,
      options.overlayColor,
      options.overlayOpacity ?? this.OVERLAY_IMAGE_DEFAULT_OVERLAY_OPACITY
    );

    this.setActiveOverlayColor(options.activeColor);
    ActiveCanvas.requestRenderAll();
  }

  removeOverlayImage(): void {
    if (ActiveCanvas.backgroundCanvas?.overlayImage) {
      ActiveCanvas.backgroundCanvas.overlayImage.dispose();
      ActiveCanvas.backgroundCanvas.overlayImage = null;
    }
    this.setActiveOverlayColor(null);
    const backgroundImage = ActiveCanvas.backgroundCanvas?.backgroundImage as fabric.Image;
    if (backgroundImage) {
      backgroundImage.opacity = this.ACTIVE_DRAWING_DEFAULT_OVERLAY_OPACITY;
    }
  }

  setBackgroundImageColor(color: string) {
    this.setActiveOverlayColor(color);
  }

  setManualAlignImageColor(color: string): void {
    if (this.manualAlignImage) {
      ActiveCanvas.applyColorToImage(this.manualAlignImage, color);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  setOverlayImageColor(color: string): void { 
    const overlayImage = ActiveCanvas.backgroundCanvas?.overlayImage as fabric.Image; 
    if (overlayImage) { 
      ActiveCanvas.applyColorToImage(overlayImage, color); 
      ActiveCanvas.requestRenderAll(); 
    } 
  }

  async addManualAlignImageToCanvas(imagePath: string, revisedImageBackgroundColor?: string, originalImageBackgroundColor?: string) {
    const [overlayImage, activeImage] = await Promise.all([
      this.drawingCompareProcessor.getManualAlignImage(imagePath),
      this.waitForBackgroundImage(),
    ]);

    ActiveCanvas.canvas.add(overlayImage);
    ActiveCanvas.canvas.controlsAboveOverlay = true;

    // Set the texture size BEFORE applying any colour filters so that WebGL
    // can accommodate the full image dimensions.  Applying a filter before
    // this call uses the old (potentially too-small) fabric.textureSize and
    // causes the image to be visually cropped even though its frame is correct.
    ActiveCanvas.setCanvasTextureSize(activeImage ? [activeImage, overlayImage] : [overlayImage]);

    // Apply color filters and trigger overlay color change before activating the object,
    // so that any canvas re-renders caused by preferredRenderingMode$ emitting (via
    // activeOverlayColor$) do not clear the active selection.
    ActiveCanvas.applyColorToImage(overlayImage, revisedImageBackgroundColor);
    this.setActiveOverlayColor(originalImageBackgroundColor);

    // bringToFront, then setActiveObject + setCoords last so the active state
    // is set after all side-effecting calls that might discard it.
    overlayImage.bringToFront();
    overlayImage.setCoords();

    // Snapshot the initial transform so computeManualAlignTransformMatrix can
    // later return the delta (move / rotate / scale) relative to this placement.
    this.manualAlignInitialTransform = overlayImage.calcTransformMatrix();
    this.manualAlignImage = overlayImage;
    ActiveCanvas.canvas.setActiveObject(overlayImage);
    this.bindManualAlignKeyboardEvents();

    this.bindManualAlignTransformEvents();
    this.emitManualAlignTransform();

    this.sharedGraphicalTakeoffFacade.calculateCanvasViewPort();

    //Set the viewport to fit the larger of the two images
    if (!activeImage || overlayImage.width > activeImage.width) {
      ActiveCanvas.fitImageToViewport(overlayImage);
    } else {
      ActiveCanvas.fitImageToViewport(activeImage);
    }

    ActiveCanvas.canvas.requestRenderAll();
  }

  private async waitForBackgroundImage(): Promise<fabric.Image | null> {
    await firstValueFrom(
      this.sharedGraphicalTakeoffFacade.loadedDrawingId$.pipe(
        filter((id) => !!id),
      )
    );
    return ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image ?? null;
  }

  /**
   * Update the manual-align overlay image dimensions by scaling it symmetrically from its center.
   * @param newWidth New width in pixels
   * @param newHeight New height in pixels
   */
  setManualAlignImageDimensions(newWidth: number, newHeight: number): void {
    const img = this.manualAlignImage;
    if (!img || !img.width || !img.height) {
      return;
    }

    const newScaleX = newWidth / img.width;
    const newScaleY = newHeight / img.height;

    img.scaleX = newScaleX;
    img.scaleY = newScaleY;
    img.setCoords();

    this.emitManualAlignTransform();
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * Rotate the manual-align overlay image.
   * @param newRotation Rotation angle in degrees
   */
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

  /**
   * Returns a {@link TransformMatrix} describing the net transform (translation,
   * rotation, scale) applied to {@link img} since it was added via
   * {@link DrawingCompareManager#addManualAlignImageToCanvas}.
   *
   * The matrix satisfies:  T_initial * result = T_current
   * (i.e. result = T_initial⁻¹ * T_current)
   *
   * This ordering ensures that when applyTransform multiplies the overlay's
   * default-position matrix (≈ T_initial) by this delta, the result equals
   * T_current — placing the overlay exactly where the user left it.
   *
   * Returns the identity matrix when no initial snapshot is available.
   */
  computeManualAlignTransformMatrix(img?: fabric.Image): TransformMatrix {
    const identity: TransformMatrix = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    const target = img ?? this.manualAlignImage;
    if (!this.manualAlignInitialTransform || !target) {
      return identity;
    }

    const currentMatrix = target.calcTransformMatrix();
    const invertedInitial = fabric.util.invertTransform(this.manualAlignInitialTransform as [number, number, number, number, number, number]);
    const delta = fabric.util.multiplyTransformMatrices(
      invertedInitial,
      currentMatrix as [number, number, number, number, number, number]
    );
    const [a, b, c, d, tx, ty] = delta;
    return { a, b, c, d, tx, ty };
  }

}