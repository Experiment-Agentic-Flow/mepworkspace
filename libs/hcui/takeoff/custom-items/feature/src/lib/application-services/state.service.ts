import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userId$: Observable<string>;
  abstract currencySymbol$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract selectedEstimateId$: Observable<string>;
  abstract featureDevEditAssemblyAfterTO$: Observable<boolean>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
}
