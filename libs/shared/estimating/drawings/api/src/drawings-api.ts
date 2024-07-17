import { Observable } from 'rxjs';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';

/**
 * `DrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingsApi {
  /**
   * List of all drawings that have been loaded for the currently selected estimate
   */
  allActiveDrawings$: Observable<Drawing[]>;

  /**
   * List of all drawings that have been loaded for the currently selected estimate whether active or inactive
   */
  allActiveAndInactiveDrawings$: Observable<Drawing[]>;

  /**
   * List of all drawing overlays that have been loaded for the currently selected estimate
   */
  drawingOverlays$: Observable<DrawingOverlay[]>;

  /**
   * Current active drawing for the currently selected estimate
   */
  selectedDrawing$: Observable<Drawing | undefined>;

   /**
   * Current active drawing scale
   */
   activeDrawingScale$: Observable<Scale>;

   isLoadDrawingsWithAnnotationsSuccess$: Observable<boolean>;

  /**
   * Checks if a drawing with the specified name already exists for the currently selected estimate
   */
  abstract checkDrawingNameExists(drawingName: string): Observable<boolean>;


  /**
   * Get all the drawing overlays for the specified estimate
   */
  abstract getDrawingOverlays(estimateId: string);

  /**
   * Delete the specified overlay
   */
  abstract deleteDrawingOverlay(drawingOverlayId: string);

  /**
   * Update the specified overlay
   */
  abstract updateDrawingOverlay(drawingOverlay: DrawingOverlay);  

  /**
   * Create a hub connection for versioning a drawing
   */
  abstract createVersionDrawingHubConnection(estimateId: string);  

  /**
   * Disconnect from the version drawing hub
   */
  abstract disconnectVersionDrawingHub(estimateId: string);
  
  abstract getDrawingsWithAnnotations(estimateId: string); 

   /**
   * Loads all drawings for the estimate
   */
   abstract loadAll(estimateId: string);

   abstract setScaleOnDrawing(scale: Scale, activeDrawing: Drawing): void;

  abstract  selectDrawing(drawingId: string): void;

  abstract  saveCalibratedDrawingScale(calibratedScale: Scale): void;
}
