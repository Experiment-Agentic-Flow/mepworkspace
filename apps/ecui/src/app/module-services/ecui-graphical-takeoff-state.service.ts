import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model'; 
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  AnnotationWith,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  annotationGroupType$: Observable<string>;
  selectedEstimateItem$: Observable<EstimateItemModel>;
  selectedEstimate$: Observable<{ id: string; name: string }>;

  selectEstimateItem = (estimateItem: EstimateItemModel) => this.estimateItemFacade.selectEstimateItem(estimateItem);
  clearEstimateItem = () => this.estimateItemFacade.clearEstimateItemsState();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationObjectInfo: AnnotationObjectInfo,
    private estimatesFacade: EstimatesFacade,
    private estimateItemFacade: EstimateItemsFacade
  ) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;
    this.annotationGroupType$ = this.annotationsFacade.annotationGroupType$;
    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;

    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$.pipe(
      map((estimate) => {
        return { id: estimate.id, name: estimate.name };
      })
    );
  }

  saveAnnotationGroupsByAction(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroupsByAction(annotationGroups);
  }

  clearSelectedAnnotationGroup() {
    this.annotationsFacade.clearSelectedAnnotations();
  }

  toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen: boolean) {
    this.annotationsFacade.toggleAnnotationDetailsPanel(isAnnotationDetailsPanelOpen);
  }

  deleteAnnotationGroupById(id: string) {
    this.annotationsFacade.deleteAnnotationGroupById(id);
  }

  public unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  public getAnnotationGroupLength(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup && annotationGroup.annotations && annotationGroup.annotations.length) {
      const groupType = annotationGroup.annotations[0].groupType;

      if (
        (this.annotationQuantityProcessor && groupType === AnnotationGroupType.dimension) ||
        groupType === AnnotationGroupType.lengthTakeoff
      ) {
        const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        result = qtys.countedLength;
      } else {
        const annotationArea = annotationGroup.annotations.firstOrDefault(
          (a) => 'area' in a && a.area && a.area !== 0
        ) as AnnotationWith<'area'>;
        if (annotationArea) result = annotationArea.length ?? 0;
      }
    }

    return result;
  }

  public getAnnotationGroupCount(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup && annotationGroup.annotations && annotationGroup.annotations.length) {
      if (
        this.annotationObjectInfo &&
        this.annotationQuantityProcessor &&
        this.annotationObjectInfo.isCountable(annotationGroup.annotations[0])
      ) {
        const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
        result = qtys.countedCount;
      }
    }

    return result;
  }

  public getAnnotationGroupArea(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup && annotationGroup.annotations) {
      const annotation = annotationGroup.annotations.firstOrDefault(
        (a) => 'area' in a && a.area && a.area !== 0
      ) as AnnotationWith<'area'>;
      if (annotation) result = annotation.area;
    }

    return result;
  }
}
