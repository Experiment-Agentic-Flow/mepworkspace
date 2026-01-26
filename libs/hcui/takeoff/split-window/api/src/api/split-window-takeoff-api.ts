import { Observable } from 'rxjs';

/**
 * `SplitWindowTakeoffApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class SplitWindowTakeoffApi  {
 
  /**
   * Observable that indicates if the takeoff scale change is successful
   */
  abstract scaleChangeSuccess$: Observable<{drawingId: string;}>;
}