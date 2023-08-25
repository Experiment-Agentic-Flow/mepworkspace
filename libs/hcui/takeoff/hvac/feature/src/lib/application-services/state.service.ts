import { Observable } from 'rxjs';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';


export abstract class StateService {
  abstract hvacContentProviders$: Observable<ContentProvider[]>;
  abstract featureHvacDynamicForms$: Observable<boolean>;
}
