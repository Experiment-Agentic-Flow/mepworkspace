import {
  AnnotationGroup,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimateId$: Observable<string>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract isAutoFittingsToggled$: Observable<boolean>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
  abstract userId$: Observable<string>;
  abstract userName$: Observable<string>;
  abstract linkSuccessResult$: Observable<{
    success: boolean;
    estimateLineItemId: string;
    measurementId: string;
    itemDescription: string;
  }>;
  abstract linkErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract isPrimaryDrawingDetached$: Observable<boolean>;
  abstract isLineItemReplaced$: Observable<boolean>;

  abstract notifyActiveAnnotationsUpdated();
  abstract startDeleteTakeoff(deleteItems: {
    estimateLineItemIdList: string[];
    annotationGroupIdList: string[];
    estimateId: string;
  });

  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  abstract linkLineItemAnnotation(linkItem: {
    estimateLineItemId: string;
    measurementId: string;
    estimateId: string;
    count: number;
    length: number;
    itemDescription: string;
    annotationSourceName: string;
    drawingId: string;
    annotationGroupsToSave?: AnnotationGroup[];
  });
  abstract updateDescriptionsByTakeoffIds(actionPayload: DescriptionByTakeoffIds);
}
