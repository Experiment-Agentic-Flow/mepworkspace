import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class LibraryTakeoffDataAccessStateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
}
