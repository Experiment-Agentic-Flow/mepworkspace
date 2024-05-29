import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

/**
 * `DrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingsApi {
  /**
   * List of all drawings that have been loaded for the currently selected estimate
   */
  allActiveDrawings$: Observable<Drawing[]>;

  /**
   * Current active drawing for the currently selected estimate
   */
  selectedDrawing$: Observable<Drawing | undefined>;

  /**
   * Checks if a drawing with the specified name already exists for the currently selected estimate
   */
  abstract checkDrawingNameExists(drawingName: string): Observable<boolean>;
}
