import { ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  AnnotationGroup,
  AnnotationGroupType,
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract assemblyFavoritesContentProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract currencySymbol$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract customerWbsNodes$: Observable<WbsNode[]>;
  abstract estimateReferenceTrees$: Observable<WbsReferenceData[]>;
  abstract customerForest$: Observable<string>;
  abstract nodesLoaded$: Observable<boolean>;
  abstract estimateWbsTrees$: Observable<WorkBreakdownTree[]>;
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract isAttachmentsSliderOpened$: Observable<boolean>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract isDuplicateRowAuditTrailEnabled$: Observable<boolean>;
  abstract isAutomaticFittingsEnabled$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract updateScaleInformation$: Observable<{ success: boolean }>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract featureLineItemAttachments$: Observable<boolean>;
  abstract isUnlinkedSuccessfully$: Observable<boolean>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  abstract unlinkErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract featureDevEditAssemblyAfterTO$: Observable<boolean>;
  abstract featureSaveEditedAssembly$: Observable<boolean>;
  abstract isFavoritesNewUXEnabled$: Observable<boolean>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract isFittingGenerationEnabled$: Observable<boolean>;
  abstract measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;
  abstract takeoffQuantityCleared$: Observable<void>;
  abstract takeoffStarted$: Observable<ActiveTakeoff>;
  abstract takeoffFinished$: Observable<void>;

  abstract getWorkBreakdownTreeIdColors(treeIds: string[]): Observable<{ treeId: string; color: string }[]>;
  abstract loadNodes(treesInformation: { forestId: string; treeId: string; deletedNodes: boolean }[]);
  abstract toggleAttachmentsSlider(isOpened: boolean);
  abstract createLineItemsAnnotations(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup);
  abstract unlinkLineItemAnnotation(unlinkItem: {
    estimateLineItemId: string;
    estimateId: string;
    annotationGroupId: string;
  });
  abstract showLinkLineItemSnackbar(
    selectedLineItemId: string,
    itemDescription: string,
    lineItemType: AnnotationGroupType
  );
  abstract initializeGraphicalTakeoffStateForSaga();
  abstract startDeleteTakeoff(deleteItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
  });
  abstract createTakeoffHubConnection(estimateId: string, userId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string);
  abstract isPrimaryDrawingDetached$: Observable<boolean>;
  abstract isPrimaryDrawingDetachable$: Observable<boolean>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract isAnnotationGroupUpdated$: Observable<boolean>;
  abstract deleteLineItem(estimateLineItemId: string, estimateLineItemDescription: string);
  abstract currentAnnotationLinkedQty$: Observable<Quantities>;
  abstract updateTakeoffCount(quantity: number);
  abstract updateTakeoffLength(quantity: number);
  abstract addConnector(
    currentAnnotationId: string,
    currentAnnotationDescription: string,
    connector: LengthTakeoffCircleAnnotation,
    line: LengthTakeoffLineAnnotation
  );
  abstract removeLastConnector();
  abstract clearSolutionsFromState();
}
