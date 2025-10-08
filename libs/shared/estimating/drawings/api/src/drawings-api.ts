import { Signal } from '@angular/core';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Drawing,
  DrawingOverlay,
  RenameDrawingContext,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

/**
 * `DrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingsApi {
  /**
   * List of all active drawings that have been loaded for the currently selected estimate
   */
  allActiveDrawings$: Observable<Drawing[]>;
  /**
   * List of all active drawings that have been loaded for the currently selected estimate
   */
  allActiveDrawings: Signal<Drawing[]>;

  /**
   * List of all drawings that have been loaded for the currently selected estimate whether active or inactive
   */
  allActiveAndInactiveDrawings$: Observable<Drawing[]>;

  renameContext$: Observable<RenameDrawingContext>;

  /**
   * List of all drawing overlays that have been loaded for the currently selected estimate
   */
  drawingOverlays$: Observable<DrawingOverlay[]>;

  /**
   * Represents if drawings have been realigned
   */
  drawingsRealigned$: Observable<boolean>;

  /**
   * Current active drawing for the currently selected estimate
   */
  selectedDrawing$: Observable<Drawing | undefined>;

  /**
   * Current active drawing for the currently selected estimate
   */
  selectedDrawing: Signal<Drawing | undefined>;

  /**
   * Current active drawing scale
   */
  activeDrawingScale$: Observable<Scale>;

  isChangeScaleInProgress$: Observable<boolean>;

  isLoadDrawingsWithAnnotationsSuccess$: Observable<boolean>;

  /**
   * Emits true if currently handling page reviews. Use this to know when the PDF renderer is busy.
   */
  readonly isReviewingPages$: Observable<boolean>;
  showSpinnerDuringScaleChange: boolean;

  /**
   * Set the rename drawing context to show/hide manual/auto rename options.
   */
  abstract setRenameDrawingContext(context: RenameDrawingContext): void;

  /**
   * Checks if a drawing with the specified name already exists for the currently selected estimate
   */
  abstract checkDrawingNameAndNumberExists(
    excludeId: string,
    drawingName: string,
    numberText: string
  ): Observable<boolean>;

  /**
   * Get all the drawing overlays for the specified estimate
   */
  abstract getDrawingOverlays(estimateId: string): void;

  /**
   * Delete the specified overlay
   */
  abstract deleteDrawingOverlay(drawingOverlayId: string);

  /**
   * Realign the drawing overlay
   */
  abstract realignDrawingOverlay(drawingOverlay: Partial<DrawingOverlay>);

  /**
   * Update the specified overlay
   */
  abstract updateDrawingOverlay(drawingOverlay: DrawingOverlay): void;

  /**
   * Update the drawing matrix
   */
  abstract updateDrawingMatrix(drawingId: string, transformMatrix: TransformMatrix);

  abstract getDrawingsWithAnnotations(estimateId: string): void;

  /**
   * Loads all drawings for the estimate
   */
  abstract loadAll(estimateId: string): void;

  abstract setScaleOnDrawing(scale: Scale, activeDrawing: Drawing, scaleMultiplier: number): void;

  abstract selectDrawing(drawingId: string): void;

  abstract rotateSelectedDrawing(rotation: number): void;

  abstract saveCalibratedDrawingScale(calibratedScale: Scale): void;

  abstract saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean): void;

  abstract replaceDrawingOverlay(overlay: DrawingOverlay): void;

  abstract editDrawingStatus(drawingId: string, newStatus: StatusType, oldStatus: StatusType);

  abstract selectNextDrawing(): void;

  abstract selectPreviousDrawing(): void;

  abstract selectNextSelectedDrawing(): void;

  abstract selectPreviouslySelectedDrawing(): void;

  abstract refreshDrawings(estimateId: string);

  abstract scaleChange(scale: Scale, drawing: Drawing, scaleMultiplier: number): void;
}
