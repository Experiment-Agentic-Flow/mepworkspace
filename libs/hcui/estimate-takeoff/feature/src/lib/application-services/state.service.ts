import { Observable } from 'rxjs';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentProvider, DiscriminatorIndustry, WbsNode, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract favoritesContentProviders$: Observable<ContentProvider[]>;
  abstract assemblyAddItemFavoritesContentProviders$: Observable<ContentProvider[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract isEUContent$: Observable<boolean>;
  abstract estimateIndustry$: Observable<DiscriminatorIndustry>;
  abstract isSwissRegion$: Observable<boolean>;
  abstract featureLineItemAttachments$: Observable<boolean>;
  abstract featureReplaceLineItem$: Observable<boolean>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract deletedWbsNodes$: Observable<WbsNode[]>;
  abstract wbsLastCreatedNode$: Observable<WbsNode>;
  abstract estimateReferenceTrees$: Observable<WbsReferenceData[]>;
  abstract customerForest$: Observable<string>;
  abstract nodesLoaded$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract lastUsedNode$: Observable<WbsNode>;
  abstract isManageWbsSliderOpened$: Observable<boolean>;
  abstract isAttachmentsSliderOpened$: Observable<boolean>;
  abstract featureServerSideCalculations$: Observable<boolean>;
  abstract isEditCustomItemsEnabled$: Observable<boolean>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract isCustomizeAssemblyEnabled$: Observable<boolean>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  abstract isFeatureProWbsEnabled$: Observable<boolean>;
  abstract estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  abstract isAutomaticFittingsEnabled$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;

  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]);
  abstract toggleManageWbsSlider(isOpened: boolean);
  abstract toggleAttachmentsSlider(isOpened: boolean);
}
