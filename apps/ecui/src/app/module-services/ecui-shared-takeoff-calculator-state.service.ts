import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationWith, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedTakeoffCalculatorStateService extends StateService {
  annotationLength$: Observable<number>;
  annotationCount$: Observable<{ counted: number; totalCount: number }>;
  annotationGroups$: Observable<AnnotationGroup[]>;
  annotationsSaved$: Observable<{ annotationGroupIds: string[]; correlationId: string }>;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationObjectInfo: AnnotationObjectInfo
  ) {
    super();

    this.annotationLength$ = annotationsFacade.annotationLength$;
    this.annotationCount$ = annotationsFacade.annotationCount$;
    this.annotationGroups$ = annotationsFacade.annotationGroups$;
    this.annotationsSaved$ = annotationsFacade.annotationsSaved$;
  }

  // setSelectedAnnotations(annotationGroupId: string, annotationIds: string[]) {
  //   this.annotationsFacade.setSelectedAnnotations(annotationGroupId, annotationIds);
  // }

  linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public getAnnotationGroupLength(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup && annotationGroup.annotations && annotationGroup.annotations.length) {
      const groupType = annotationGroup.annotations[0].groupType;

      if (
        (this.annotationQuantityProcessor && groupType === AnnotationsConstants.GROUP_TYPE.dimensionLine) ||
        groupType === AnnotationsConstants.GROUP_TYPE.connectedLine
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
