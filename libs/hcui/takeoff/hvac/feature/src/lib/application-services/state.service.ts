import { Observable } from 'rxjs';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';


export abstract class TakeoffHvacFeatureStateServiceInterface {
  abstract hvacContentProviders$: Observable<ContentProvider[]>;
  abstract featureHvacDynamicForms$: Observable<boolean>;
}
