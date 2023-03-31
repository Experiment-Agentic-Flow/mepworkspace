import { Injectable } from '@angular/core';
import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';
import { AnnotationGroup, AnnotationGroupSaveObject, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  annotationGroupType$: Observable<string>;
  selectedEstimateItem$: Observable<EstimateItem>;
  selectedEstimate$: Observable<{id: string, name: string}>;

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  selectEstimateItem = (estimateItem: EstimateItem) => this.estimateItemFacade.selectEstimateItem(estimateItem);

  constructor(private annotationsFacade: AnnotationsFacade, private estimateItemFacade: EstimateItemsFacade, private estimatesFacade: EstimatesFacade) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
    this.annotationGroupType$ = this.annotationsFacade.annotationGroupType$;
    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;
    
    this.selectedEstimate$ = this.estimatesFacade.seletedEstimate$.pipe(
      map((estimate) => {
        return { id: estimate.id, name: estimate.name };
      })
    );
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
