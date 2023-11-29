import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { filter } from 'rxjs/operators';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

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

  constructor(
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    private drawingSnackbarService: DrawingCanvasSnackbarService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private stateService: PrimaryDrawingStateService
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

    this.primaryDrawingFacade.getSelectedLineItemToBeLinked$
      .pipe(
        takeUntilDestroyed(),
        filter((selectedLineItem) => !!selectedLineItem)
      )
      .subscribe((selectedLineItem) => {
        this.selectedLineItemId = selectedLineItem.id;
        this.selectedLineItemDescription = selectedLineItem.description;
        this.drawingSnackbarService.toggleAnnotationLink(true);
      });

    this.stateService.selectedAnnotationGroup$.pipe(takeUntilDestroyed()).subscribe((selectedAnnotationGroup) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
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
