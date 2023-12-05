import { Component, HostListener, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCanvasSnackbarService, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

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
    private stateService: PrimaryDrawingStateService,
    private toolsProvider: ToolsProvider,
    private activeCanvasService: ActiveCanvasService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private canvasManager: CanvasManager,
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

    this.onSelectLineItem();

    this.stateService.selectedAnnotationGroup$.pipe(takeUntilDestroyed()).subscribe((selectedAnnotationGroup) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    });
  }

  private onSelectLineItem() {
    this.primaryDrawingFacade.getSelectedLineItemToBeLinked$
      .pipe(takeUntilDestroyed())
      .subscribe((selectedLineItemToBeLinked) => {
        if (selectedLineItemToBeLinked) {
          this.selectedLineItemId = selectedLineItemToBeLinked.id;
          this.selectedLineItemDescription = selectedLineItemToBeLinked.description;
          const takeoffTool =
            selectedLineItemToBeLinked.lineItemType === AnnotationGroupType.lengthTakeoff
              ? this.toolsProvider.lengthTakeoffAnnotation
              : this.toolsProvider.manualCountTakeoffAnnotation;

          this.activeCanvasService.setNextTakeoff({
            takeoffId: this.selectedLineItemId,
            command: takeoffTool,
            isLinkToEstimatingStep: true,
            canDraw: false,
          });

          if (
            this.selectedAnnotationGroup != null &&
            this.annotationObjectInfo.canGroupBeLinkedWithEstimating(this.selectedAnnotationGroup, selectedLineItemToBeLinked.lineItemType)
          ) {
            // Keep the annotation selected if is not linked and has the right type
            this.canvasManager.selectObjectsByGroupId(this.selectedAnnotationGroup.id, false);
          }
        } else {
          this.activeCanvasService.clearNextTakeoff();
        }

        this.drawingSnackbarService.toggleAnnotationLink(!!selectedLineItemToBeLinked);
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
