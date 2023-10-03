import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableLayerTemplatesFeature$: Observable<boolean>;
  abstract selectedAnnotationLayerId$: Observable<string>;
  abstract jobStyles$: Observable<Style[]>;
  abstract companyStyles$: Observable<Style[]>;
  abstract userId$: Observable<string>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedAnnotationLayerChanged(layerId: string);
}
