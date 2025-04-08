import { EstimateItem } from 'libs/ecui/shared/estimates/model/src/lib/models/estimate-item'; // TODO: get the @hcworkspace working
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract selectedEstimateItem$: Observable<EstimateItem>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract annotationGroupType$: Observable<string>;
  abstract selectedEstimate$: Observable<{ id: string; name: string }>;

  abstract selectEstimateItem(selectEstimateItem: EstimateItem);
  abstract saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]);
  abstract clearSelectedAnnotationGroup();
  abstract toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean);
  abstract deleteAnnotationGroupById(id: string);

  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);
}
