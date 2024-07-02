import { Observable } from 'rxjs';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';

/**
 * `DrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingsApi {
  /**
   * List of all drawings that have been loaded for the currently selected estimate
   */
  allActiveDrawings$: Observable<Drawing[]>;

  /**
   * List of all drawing overlays that have been loaded for the currently selected estimate
   */
  drawingOverlays$: Observable<DrawingOverlay[]>;

  /**
   * Current active drawing for the currently selected estimate
   */
  selectedDrawing$: Observable<Drawing | undefined>;

  /**
   * Checks if a drawing with the specified name already exists for the currently selected estimate
   */
  abstract checkDrawingNameExists(drawingName: string): Observable<boolean>;

  /**
   * The currently selected estimate id
   */
  abstract selectedEstimateId$: Observable<string>;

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
  abstract createVersionDrawingHubConnection(drawingId: string, userId: string);  

  /**
   * Disconnect from the version drawing hub
   */
  abstract disconnectVersionDrawingHub(drawingId: string, userId: string);
}
