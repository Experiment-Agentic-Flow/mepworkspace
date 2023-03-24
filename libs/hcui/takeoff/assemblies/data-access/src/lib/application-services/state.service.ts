import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class AssemblyTakeoffDataAccessStateServiceInterface {
  abstract contentProviders$: Observable<ContentProvider[]>;
}
