import { Injectable } from '@angular/core';
import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';
import { AnnotationGroup, AnnotationGroupSaveObject, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor, AnnotationsConstants } from "@hcworkspace/shared/estimating/annotations/util";
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  annotationGroupType$: Observable<string>;
  selectedEstimateItem$: Observable<EstimateItem>;
  selectedEstimate$: Observable<{id: string, name: string}>;

  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  selectEstimateItem = (estimateItem: EstimateItem) => this.estimateItemFacade.selectEstimateItem(estimateItem);

  constructor(private annotationsFacade: AnnotationsFacade, 
    private annotationQuantityProcessor: AnnotationQuantityProcessor, 
    private annotationObjectInfo: AnnotationObjectInfo,
    private estimatesFacade: EstimatesFacade,
    private estimateItemFacade: EstimateItemsFacade) {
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

  public setSelectedAnnotationGroupById(annotationGroupId: string) {
    this.annotationsFacade.setSelectedAnnotationGroup(annotationGroupId);
  }  

  public getAnnotationGroupLength(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup && annotationGroup.annotations && annotationGroup.annotations.length) {
      const groupType = annotationGroup.annotations[0].groupType;
      
      if (this.annotationQuantityProcessor && groupType === AnnotationsConstants.GROUP_TYPE.dimensionLine || groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) {
        const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        result = qtys.countedLength;
      } else {
        const annotationArea = annotationGroup.annotations.firstOrDefault(a => a.area && a.area !== 0);
        if (annotationArea)
          result = annotationArea.length ?? 0;      
      }
    }

    return result;
  }

  public getAnnotationGroupCount(annotationGroup: AnnotationGroup): number {
    let result: number;
    
    if (annotationGroup && annotationGroup.annotations && annotationGroup.annotations.length) {
      if (this.annotationObjectInfo && this.annotationQuantityProcessor && this.annotationObjectInfo.isCountable(annotationGroup.annotations[0])) {
        const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        result = qtys.countedCount;
      }
    }

    return result;
  }

  public getAnnotationGroupArea(annotationGroup: AnnotationGroup): number {
    let result: number;
    
    if (annotationGroup && annotationGroup.annotations) {
      const annotation = annotationGroup.annotations.firstOrDefault(a => a.area && a.area !== 0);
      if (annotation)
        result = annotation.area;
    }

    return result;
  }

}
