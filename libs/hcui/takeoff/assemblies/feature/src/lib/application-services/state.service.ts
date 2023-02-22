import { Observable } from 'rxjs';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';


export abstract class TakeoffAssembliesStateService {
  abstract assembliesContentProviders$: Observable<ContentProvider[]>;
}
