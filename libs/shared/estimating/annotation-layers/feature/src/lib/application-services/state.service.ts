import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedAnnotationLayerId$: Observable<string>;
  abstract styles$: Observable<Style[]>;
  abstract userId$: Observable<string>;
  abstract selectedAnnotationLayerChanged(layerId: string);
}
