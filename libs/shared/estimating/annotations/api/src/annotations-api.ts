import { Observable } from 'rxjs';

/**
 * `AnnotationsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AnnotationsApi {
  /**
   * Emits the changed quantities or links.
   *
   */
  readonly annotationQtyOrLinkChanged$: Observable<{ changedAnnotationGroupIds: string[] }>;
}
