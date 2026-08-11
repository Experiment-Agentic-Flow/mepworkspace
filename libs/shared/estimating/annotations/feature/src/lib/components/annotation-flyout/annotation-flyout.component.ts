import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-flyout',
  templateUrl: './annotation-flyout.component.html',
  styleUrls: ['./annotation-flyout.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationFlyoutComponent implements OnDestroy {
  currentRunAnnotationGroup: AnnotationGroup;
  countedCount: number;
  totalCount: number;
  countedSegments: number;
  totalSegments: number;
  countedLength: number;
  totalArea: number;
  uom: string;
  showFlyout$: Observable<boolean>;
  canDisplayFlyoutForCurrentRunGroupType = false;

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private stateService: StateService
  ) {
    this.showFlyout$ = this.stateService.showFlyoutForCurrentRun$;

    this.annotationsFacade.currentAnnotation$.pipe(takeUntil(this.unsubscribe$)).subscribe((currentAnnotation) => {
      this.currentRunAnnotationGroup = currentAnnotation;

      this.setCanDisplayFlyoutForCurrentRunGroupType();

      if (this.currentRunAnnotationGroup) {
        const quantities = this.annotationQuantityProcessor.getMeasurementQuantities(this.currentRunAnnotationGroup);
        this.countedCount = quantities.countedCount;
        this.totalCount = quantities.totalCount;
        this.countedSegments = quantities.countedSegments;
        this.totalSegments = quantities.totalSegments;
        this.countedLength = quantities.countedLength;
        this.totalArea = quantities.totalArea;
      }
    });

    this.stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeDrawing) => {
      this.uom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private setCanDisplayFlyoutForCurrentRunGroupType() {
    this.canDisplayFlyoutForCurrentRunGroupType = Boolean(
      this.currentRunAnnotationGroup?.annotations?.length > 0 &&
      [
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
      ].includes(this.currentRunAnnotationGroup.annotations[0].groupType)
    );
  }
}
