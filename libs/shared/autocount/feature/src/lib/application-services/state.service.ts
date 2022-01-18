import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';

export abstract class StateService {
  abstract activeDrawing$: Observable<Drawing>;
  abstract allDrawings$: Observable<Drawing[]>;
}
