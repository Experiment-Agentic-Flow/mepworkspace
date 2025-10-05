import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedTakeoffCalculatorStateService extends StateService {
  annotationGroups$: Observable<AnnotationGroup[]>;
  annotationsSaved$: Observable<{ annotationGroupIds: string[]; correlationId: string }>;
  currentAnnotation$: Observable<AnnotationGroup>;
  annotationsMeasurementSystem$: Observable<MeasurementSystem>;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor
  ) {
    super();
    
    this.annotationsMeasurementSystem$ = this.estimatesFacade.selectedEstimateMeasurementSystem$;
    this.annotationGroups$ = annotationsFacade.annotationGroups$;
    this.annotationsSaved$ = annotationsFacade.annotationsSaved$;
    this.currentAnnotation$ = annotationsFacade.currentAnnotation$;
  }

  linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public getAnnotationGroupLength(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
      result = qtys.totalLength;
    }

    return result;
  }

  public getAnnotationGroupCount(annotationGroup: AnnotationGroup): number {
    let result: number;
    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
      result = qtys.countedCount;
    }

    return result;
  }

  public getAnnotationGroupArea(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup);
      result = qtys.totalArea;
    }

    return result;
  }
}
