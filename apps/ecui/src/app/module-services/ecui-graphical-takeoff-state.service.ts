import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { EstimateItemsFacade, EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItemModel } from '@hcworkspace/ecui/shared/estimates/model';
import { ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  currentAnnotation$: Observable<AnnotationGroup>;
  annotationGroups$: Observable<AnnotationGroup[]>;
  annotationsSaved$: Observable<{
    annotationGroupIds: string[];
    drawingId: string;
    replacedAnnotationGroups: AnnotationGroup[];
    correlationId: string;
  }>;

  selectedEstimateItem$: Observable<EstimateItemModel>;
  selectedEstimate$: Observable<{ id: string; name: string }>;

  selectEstimateItem = (estimateItem: EstimateItemModel) => this.estimateItemFacade.selectEstimateItem(estimateItem);
  clearEstimateItem = () => this.estimateItemFacade.clearEstimateItemsState();
  isMetricAnnotations = false;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private estimatesFacade: EstimatesFacade,
    private estimateItemFacade: EstimateItemsFacade
  ) {
    super();

    this.estimatesFacade.selectedEstimateMeasurementSystem$
      .pipe(takeUntilDestroyed())
      .subscribe((measurementSystem) => {
        this.isMetricAnnotations = measurementSystem === MeasurementSystem.MetricScale;
      });

    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroup$;

    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;

    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
    this.annotationsSaved$ = this.annotationsFacade.annotationsSaved$;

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

  deleteAnnotationGroupById(id: string) {
    this.annotationsFacade.deleteAnnotationGroupById(id);
  }

  public unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]) {
    this.annotationsFacade.unlinkTakeoffs(unlinkTakeoffIds);
  }

  public linkAnnotationGroup(groupId: string, takeoffId: string) {
    this.annotationsFacade.linkAnnotationGroup(groupId, takeoffId);
  }

  getDrawingAreaUnit(): string {
    return this.isMetricAnnotations ? 'm2' : 'sqft'; // this will do for now
  }

  getDrawingLengthUnit(): string {
    return this.isMetricAnnotations ? 'm' : 'ft'; // this will do for now
  }

  getDrawingCountUnit(): string {
    return 'each';
  }

  public getAnnotationGroupQuantities(annotationGroup: AnnotationGroup): {
    count: ValueAndUnit;
    length: ValueAndUnit;
    area: ValueAndUnit;
  } {
    let result = {} as { count: ValueAndUnit; length: ValueAndUnit; area: ValueAndUnit };

    if (annotationGroup?.annotations?.length) {
      const qtys = this.annotationQuantityProcessor.getMeasurementQuantities(annotationGroup);

      result.count = { value: qtys.countedCount, unit: this.getDrawingCountUnit() };
      result.length = { value: qtys.totalLength, unit: this.getDrawingLengthUnit() };
      result.area = { value: qtys.totalArea, unit: this.getDrawingAreaUnit() };
    }

    return result;
  }
}
