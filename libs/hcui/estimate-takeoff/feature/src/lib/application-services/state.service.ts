import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { DataGridRegion } from '../regional-grid-configurations/data-grid-region';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProviderConfig[]>;
  abstract currencySymbol$: Observable<string>;
  abstract region$: Observable<DataGridRegion>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract isItemAdded$: Observable<boolean>;
  abstract wbsLastCreatedNode$: Observable<WbsNode>;
  abstract regionIndustryReferenceTreeId$: Observable<string>;
  abstract customerForest$: Observable<string>;
  abstract addEstimateLineItem(estimateItem: EstimateLineItem);
  abstract prepareWbsNodeCreation(nodeName: string);
  abstract loadNodes(forestId: string, treeId: string);
}
