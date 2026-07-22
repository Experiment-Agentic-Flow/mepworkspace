import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateItem$: Observable<EstimateItemModel>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract selectedEstimate$: Observable<{ id: string; name: string }>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract annotationsSaved$: Observable<{
    annotationGroupIds: string[];
    drawingId: string;
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  }>;

  abstract getAnnotationGroupQuantities(annotationGroup: AnnotationGroup): {
    count: ValueAndUnit;
    length: ValueAndUnit;
    area: ValueAndUnit;
  };
  abstract selectEstimateItem(selectEstimateItem: EstimateItemModel);
  abstract clearEstimateItem();
  abstract saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]);
  abstract clearSelectedAnnotationGroup();
  abstract deleteAnnotationGroupById(id: string);

  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);

  abstract getDrawingAreaUnit(): string;
  abstract getDrawingLengthUnit(): string;
  abstract getDrawingCountUnit(): string;
}
