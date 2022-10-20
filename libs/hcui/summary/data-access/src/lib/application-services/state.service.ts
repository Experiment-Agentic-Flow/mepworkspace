import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
   abstract allDrawings$:Observable<Drawing[]>;
  }
