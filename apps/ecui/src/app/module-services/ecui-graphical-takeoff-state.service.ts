import { Injectable } from '@angular/core';
import { EstimateItemsFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';
import { AnnotationGroup, AnnotationGroupSaveObject, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  annotationGroupType$: Observable<string>;
  selectedEstimateItem$: Observable<EstimateItem>;

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  selectEstimateItem = (estimateItem: EstimateItem) => this.estimateItemFacade.selectEstimateItem(estimateItem);

  constructor(private annotationsFacade: AnnotationsFacade, private estimateItemFacade: EstimateItemsFacade) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
    this.annotationGroupType$ = this.annotationsFacade.annotationGroupType$;
    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;
  }

  saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroupsByAction(annotationGroups);
  }
  
  saveNonTakeoffAnnotations(annotationGroup: AnnotationGroup) {
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  clearSelectedAnnotationGroup() {
    this.annotationsFacade.clearSelectedAnnotationGroup();
  }

  toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean) {
    this.annotationsFacade.toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen);
  }

  clearSelectedAnnotationIds() {
    this.annotationsFacade.clearSelectedAnnotationIds();
  }

  deleteAnnotationGroupById(id: string) {
    this.annotationsFacade.deleteAnnotationGroupById(id);
  }

  public unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds)
  }

  public linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }  
}
