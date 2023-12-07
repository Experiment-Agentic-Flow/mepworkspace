import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ActiveCanvasService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { BehaviorSubject, filter } from 'rxjs';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
})
export class SplitPrimaryDrawingComponent implements OnInit {
  private shouldSendCombineMessage = true;
  private selectedLineItemId: string;
  private selectedLineItemDescription: string;
  private selectedAnnotationGroup: AnnotationGroup;
  private isSpinnerVisible = new BehaviorSubject<boolean>(false);
  isSpinnerVisible$ = this.isSpinnerVisible.asObservable();

  constructor(
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    private drawingSnackbarService: DrawingCanvasSnackbarService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private stateService: PrimaryDrawingStateService,
    private activeCanvasService: ActiveCanvasService
  ) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached && this.isSplitWindow()) {
          this.shouldSendCombineMessage = false;
          window.self.close();
        }
      });

    this.prepareAnnotationLink();

    this.primaryDrawingFacade.linkLineItemAnnotationCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.activeCanvasService.clearNextTakeoff();
      this.drawingSnackbarService.toggleAnnotationLink(false);
      this.isSpinnerVisible.next(false);
    });

    this.primaryDrawingFacade.linkLineItemAnnotationFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible.next(false);
    });

    this.stateService.selectedAnnotationGroup$.pipe(takeUntilDestroyed()).subscribe((selectedAnnotationGroup) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    });
  }

  private prepareAnnotationLink() {
    this.primaryDrawingFacade.selectedLineItemToBeLinked$
      .pipe(
        takeUntilDestroyed(),
        filter((selectedLineItemToBeLinked) => !!selectedLineItemToBeLinked)
      )
      .subscribe((selectedLineItemToBeLinked) => {
        this.selectedLineItemId = selectedLineItemToBeLinked.payload.selectedLineItemId;
        this.selectedLineItemDescription = selectedLineItemToBeLinked.payload.itemDescription;

        this.activeCanvasService.setNextTakeoff({
          takeoffId: this.selectedLineItemId,
          command: selectedLineItemToBeLinked.payload.takeoffTool,
          isLinkToEstimatingStep: true,
          canDraw: false,
        });

        this.drawingSnackbarService.toggleAnnotationLink(true);
      });
  }

  ngOnInit() {}

  private isSplitWindow() {
    return window.opener && window.opener !== window;
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    if (this.isSplitWindow() && this.shouldSendCombineMessage) {
      this.primaryDrawingFacade.combinePrimaryDrawing();
    }
  }

  onAnnotationLinkBtnClicked() {
    this.isSpinnerVisible.next(true);

    let groupQuantities = this.annotationQuantityProcessor.getGroupQuantities(this.selectedAnnotationGroup);
    this.primaryDrawingFacade.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      annotationGroupId: this.selectedAnnotationGroup.id,
      estimateId: this.selectedAnnotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.selectedLineItemDescription,
    });
  }
}
