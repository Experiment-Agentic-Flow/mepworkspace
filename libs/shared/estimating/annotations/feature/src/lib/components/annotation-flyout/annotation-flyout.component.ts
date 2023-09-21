import { Component, OnDestroy } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-flyout',
  templateUrl: './annotation-flyout.component.html',
  styleUrls: ['./annotation-flyout.component.scss'],
})
export class AnnotationFlyoutComponent implements OnDestroy {
  currentRunAnnotationGroup: AnnotationGroup;
  countedCount: number = 0;
  totalCount: number = 0;
  countedSegments: number = 0;
  totalSegments: number = 0;
  countedLength: number = 0;
  annotationLengthUom: string;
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
        const quantities = this.annotationQuantityProcessor.getGroupQuantities(this.currentRunAnnotationGroup, true);
        this.countedCount = quantities.countedCount;
        this.totalCount = quantities.totalCount;
        this.countedSegments = quantities.countedSegments;
        this.totalSegments = quantities.totalSegments;
        this.countedLength = quantities.countedLength;
      }
    });

    this.stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeDrawing) => {
      this.annotationLengthUom = activeDrawing?.scale?.drawingUoM?.abbreviation;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private setCanDisplayFlyoutForCurrentRunGroupType() {
    this.canDisplayFlyoutForCurrentRunGroupType = Boolean(
      this.currentRunAnnotationGroup?.annotations?.length > 0 &&
        [
          CANVAS_OBJECT_GROUP_TYPE.connectedLine.toString(),
          CANVAS_OBJECT_GROUP_TYPE.pointGroup.toString(),
          CANVAS_OBJECT_GROUP_TYPE.searchResults.toString(),
        ].includes(this.currentRunAnnotationGroup.annotations[0].groupType)
    );
  }
}
