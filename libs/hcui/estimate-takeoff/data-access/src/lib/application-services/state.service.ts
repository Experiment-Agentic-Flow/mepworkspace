import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';

export abstract class StateService {
  abstract contentProvider$: Observable<ContentProviderConfig>;
  abstract isNAMechanicalGrid$: Observable<boolean>;
  abstract isNAElectricalGrid$: Observable<boolean>;
  abstract isUkGrid$: Observable<boolean>;
  abstract isCHGrid$: Observable<boolean>;
}
