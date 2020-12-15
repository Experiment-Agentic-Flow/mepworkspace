import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { DataGridRegion } from '../regional-grid-configurations/data-grid-region';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProviderConfig[]>;
  abstract currencySymbol$: Observable<string>;
  abstract region$: Observable<DataGridRegion>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
}
