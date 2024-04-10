import { Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract region$: Observable<Region>;
  abstract enableCustomSymbolPointsFeature$: Observable<boolean>;
}
