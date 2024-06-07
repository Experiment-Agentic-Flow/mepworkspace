import { Observable } from 'rxjs';

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {
  abstract featureRealignDrawings$: Observable<any | undefined>;
}
