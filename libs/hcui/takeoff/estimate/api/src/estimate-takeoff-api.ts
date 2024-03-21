import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * `EstimateTakeoffApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class EstimateTakeoffApi {
  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string,
    itemDescription: string,
    lineItemType: AnnotationGroupType,
  }>;
  abstract cancelLinkAnnotation$: Observable<void>;
}
