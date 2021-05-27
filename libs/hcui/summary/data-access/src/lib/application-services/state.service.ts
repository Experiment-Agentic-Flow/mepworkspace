import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
   abstract allDrawings$:Observable<Drawing[]>;
  }
