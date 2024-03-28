import { Observable } from 'rxjs';

/**
 * `SplitPrimaryDrawingApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class SplitPrimaryDrawingApi {
  abstract toggleTakeoffOnDrawingCompare$: Observable<{
    payload: {
      toggleTakeoff: boolean
    }
  }>;
}