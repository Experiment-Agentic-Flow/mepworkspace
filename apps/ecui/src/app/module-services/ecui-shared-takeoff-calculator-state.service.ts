import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EcuiSharedTakeoffCalculatorStateService extends StateService {
  annotationGroups$: Observable<AnnotationGroup[]>;
  annotationsSaved$: Observable<{
    annotationGroupIds: string[];
    drawingId: string;
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  }>;
  currentAnnotation$: Observable<AnnotationGroup>;
  isMetricAnnotations = false;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor
  ) {
    super();

    this.annotationGroups$ = annotationsFacade.annotationGroups$;
    this.annotationsSaved$ = annotationsFacade.annotationsSaved$;
    this.currentAnnotation$ = annotationsFacade.currentAnnotation$;

    this.estimatesFacade.selectedEstimateMeasurementSystem$
      .pipe(takeUntilDestroyed())
      .subscribe((measurementSystem) => {
        this.isMetricAnnotations = measurementSystem === MeasurementSystem.MetricScale;
      });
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
      const qtys = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);
      result = qtys.totalLength;
    }

    return result;
  }

  public getAnnotationGroupCount(annotationGroup: AnnotationGroup): number {
    let result: number;
    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);
      result = qtys.countedCount;
    }

    return result;
  }

  public getAnnotationGroupArea(annotationGroup: AnnotationGroup): number {
    let result: number;

    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);
      result = qtys.totalArea;
    }

    return result;
  }

  public getDrawingAreaUnit(): string {
    return this.isMetricAnnotations ? 'm2' : 'sqft'; // this will do for now
  }

  public getDrawingLengthUnit(): string {
    return this.isMetricAnnotations ? 'm' : 'ft'; // this will do for now
  }

  public getDrawingCountUnit(): string {
    return 'each';
  }
}
