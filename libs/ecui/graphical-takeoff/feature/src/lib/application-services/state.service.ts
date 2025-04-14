import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateItem$: Observable<EstimateItemModel>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract annotationGroupType$: Observable<string>;
  abstract selectedEstimate$: Observable<{ id: string; name: string }>;

  abstract selectEstimateItem(selectEstimateItem: EstimateItemModel);
  abstract clearEstimateItem();
  abstract saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]);
  abstract clearSelectedAnnotationGroup();
  abstract toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean);
  abstract deleteAnnotationGroupById(id: string);

  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);
}
