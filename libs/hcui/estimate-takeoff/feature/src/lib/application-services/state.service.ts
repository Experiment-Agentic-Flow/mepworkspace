import { Observable } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';
import { ContentProvider } from '@hcworkspace/hcui/content-providers/feature';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract companyIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract wbsLastCreatedNode$: Observable<WbsNode>;
  abstract regionIndustryReferenceTreeId$: Observable<string>;
  abstract customerForest$: Observable<string>;
  abstract nodesLoaded$: Observable<boolean>;
  abstract prepareWbsNodeCreation(nodeName: string);
  abstract loadNodes(forestId: string, treeId: string);
}
