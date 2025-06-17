import { Observable } from 'rxjs';

/**
 * `SplitWindowDrawingApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class SplitWindowDrawingApi  {
 
  /**
   * Observable that indicates whether the window drawing is detached
   */
  abstract readonly isPrimaryDrawingDetached$: Observable<boolean>;
}