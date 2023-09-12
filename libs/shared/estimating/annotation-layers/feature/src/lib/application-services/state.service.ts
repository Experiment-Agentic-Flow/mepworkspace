import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableLayerTemplatesFeature$: Observable<boolean>;
  abstract selectedAnnotationLayerId$: Observable<string>;
  abstract jobStyles$: Observable<Style[]>;
  abstract companyStyles$: Observable<Style[]>;
  abstract userId$: Observable<string>;
  abstract selectedAnnotationLayerChanged(layerId: string);
}
