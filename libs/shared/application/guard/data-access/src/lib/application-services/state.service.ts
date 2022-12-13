import { Observable } from 'rxjs';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

export abstract class StateService {
  abstract license$: Observable<TrimbleLicense>;
}
