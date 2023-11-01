import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class HvacTakeoffDataAccessStateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
}
