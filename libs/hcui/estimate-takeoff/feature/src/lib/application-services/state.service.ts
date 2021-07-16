import { Observable } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentProvider, DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract favoritesContentProviders$: Observable<ContentProvider[]>;
  abstract assemblyAddItemFavoritesContentProviders$: Observable<ContentProvider[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract estimateIndustry$: Observable<DiscriminatorIndustry>;
  abstract featureFavoriteListMgmt$: Observable<boolean>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureWBS$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract wbsLastCreatedNode$: Observable<WbsNode>;
  abstract regionIndustryReferenceTree$: Observable<WbsReferenceData>;
  abstract customerForest$: Observable<string>;
  abstract nodesLoaded$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract lastUsedNode$: Observable<WbsNode>;
  abstract isBaseManageWbsEnabled$: Observable<boolean>;
  abstract isManageWbsSliderOpened$: Observable<boolean>;
  abstract featureServerSideCalculations$: Observable<boolean>;
  abstract isEditCustomItemsEnabled$: Observable<boolean>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract isCustomizeAssemblyEnabled$: Observable<boolean>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract prepareWbsNodeCreation(nodeName: string);
  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]);
  abstract addEstimateItem(estimateLineItem: EstimateLineItem, node: WbsNode);
  abstract toggleManageWbsSlider(isOpened: boolean);
}
