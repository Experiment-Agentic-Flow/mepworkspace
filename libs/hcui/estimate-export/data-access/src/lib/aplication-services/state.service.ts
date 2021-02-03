import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';

export abstract class StateService {
  abstract allDrawings$: Observable<Drawing[]>;
  abstract closeoutState$: Observable<CloseoutState>;
}
