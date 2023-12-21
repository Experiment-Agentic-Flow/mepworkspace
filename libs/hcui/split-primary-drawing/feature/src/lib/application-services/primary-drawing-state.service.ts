import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class PrimaryDrawingStateService {
  abstract isPrimaryDrawingDetachable$: Observable<boolean>;  
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
}
