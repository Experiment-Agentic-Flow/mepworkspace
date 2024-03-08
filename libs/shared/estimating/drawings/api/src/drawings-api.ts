import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

/**
 * `DrawingsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingsApi {
  /**
   * List of all drawings that have been loaded for the currently selected estimate
   */
  allDrawings$: Observable<Drawing[]>;

  /**
   * Checks if a drawing with the specified name already exists for the currently selected estimate
   */
  abstract checkDrawingNameExists(estimateId: string, drawingName: string): Observable<boolean>;
}
