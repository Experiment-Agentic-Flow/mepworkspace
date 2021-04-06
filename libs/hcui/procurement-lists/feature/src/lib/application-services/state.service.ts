import { Observable } from "rxjs";
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract contentViewType$: Observable<ContentViewType>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
}
