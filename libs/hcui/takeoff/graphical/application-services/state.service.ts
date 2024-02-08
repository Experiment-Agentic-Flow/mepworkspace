import {
  AnnotationGroup,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentAnnotationLinkedQty$: Observable<Quantities>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract isAutoFittingsToggled$: Observable<boolean>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
  abstract linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    annotationGroupId: string;
    itemDescription: string;
  }>;
  abstract linkErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract isAutoRenameSnapshotPanelOpen$: Observable<boolean>;
  abstract isPrimaryDrawingDetached$: Observable<boolean>;
  abstract featureDevEditAssemblyAfterTO$: Observable<boolean>;
  abstract featureSaveEditedAssembly$: Observable<boolean>;
  abstract featureRecommendedTakeoff$: Observable<boolean>;
  abstract isLineItemReplaced$: Observable<boolean>;
  abstract isPrimaryDrawingDetachable$: Observable<boolean>;

  abstract notifyActiveAnnotationsUpdated();
  abstract startDeleteTakeoff(deleteItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
  });
  abstract createTakeoffHubConnection(estimateId: string, userId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string);
  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  abstract linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    annotationGroupId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
  });  
  abstract updateDescriptionsByTakeoffIds(actionPayload: DescriptionByTakeoffIds);
  abstract updateScale(drawingId, scaleMultiplier);
}
