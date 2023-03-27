import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract companyStyles$: Observable<Style[]>;
  abstract selectedAnnotationLayerId$: Observable<string>;
  abstract selectedAnnotationLayerChanged(layerId: string);
}
