import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  selectedEstimate$: Observable<Estimate>;
  annotationGroups$: Observable<AnnotationGroup[]>;
}
