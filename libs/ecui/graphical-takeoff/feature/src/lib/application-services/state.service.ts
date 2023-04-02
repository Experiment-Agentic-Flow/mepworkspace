import { EstimateItem } from "@hcworkspace/ecui/shared/estimates/feature";
import { AnnotationGroup, AnnotationGroupSaveObject, UnlinkTakeoffId } from "@hcworkspace/shared/estimating/annotations/model";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract selectedEstimateItem$: Observable<EstimateItem>;
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract annotationGroupType$: Observable<string>;
  abstract selectedEstimate$: Observable<{id: string, name: string}>;

  abstract cancelCurrentTakeoff();
  abstract selectEstimateItem(selectEstimateItem: EstimateItem);
  abstract saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]);
  abstract saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup);
  abstract clearSelectedAnnotationGroup();
  abstract toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean);
  abstract clearSelectedAnnotationIds();
  abstract deleteAnnotationGroupById(id: string);

  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);
  abstract setSelectedAnnotationGroupById(groupId: string);

}
