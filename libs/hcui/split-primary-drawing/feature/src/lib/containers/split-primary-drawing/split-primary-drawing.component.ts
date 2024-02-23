import { Component, HostListener } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { AnnotationGroup, AnnotationGroupType, DrawingCompareConfig } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingCanvasSnackbarService, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME, CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { BehaviorSubject, distinctUntilChanged, filter, withLatestFrom } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-primary-drawing',
  templateUrl: './split-primary-drawing.component.html',
  styleUrls: ['./split-primary-drawing.component.scss'],
  providers: [TakeoffAutomaticFittingService],
})
export class SplitPrimaryDrawingComponent {
  selectedEstimateLineItemId$: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  isSpinnerVisible = false;
  isDrawingCompareMode = false;
  drawingCompareConfig: DrawingCompareConfig;

  private selectedLineItemId: string;
  private selectedLineItemDescription: string;
  private selectedAnnotationGroup: AnnotationGroup;
  private activeDrawing: Drawing;
  private selectedEstimateId: string;
  private estimateLineItemId: string;

  constructor(
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    public drawingSnackbarService: DrawingCanvasSnackbarService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private stateService: PrimaryDrawingStateService,
    private activeCanvasService: ActiveCanvasService,
    private canvasManager: CanvasManager,
    private toolsProvider: ToolsProvider,
    private takeoffAutomaticFittingService: TakeoffAutomaticFittingService
  ) {
    this.primaryDrawingFacade.setIsPrimaryDrawingDetached();

    this.primaryDrawingFacade.isPrimaryDrawingDetached$
      .pipe(takeUntilDestroyed())
      .subscribe((isPrimaryDrawingDetached) => {
        if (!isPrimaryDrawingDetached) {
          window.self.close();
          this.focusMainApplicationWindow();
        }
      });

    this.primaryDrawingFacade.activeTakeoff$
      .pipe(
        takeUntilDestroyed(),
        filter((activeTakeoff) => !!activeTakeoff)
      )
      .subscribe((activeTakeoff) => {
        if (activeTakeoff.estimateLineItemId) {
          this.estimateLineItemId = activeTakeoff.estimateLineItemId;
        } else {
          this.estimateLineItemId = activeTakeoff.takeoffIdValue;
        }
      });

    this.prepareAnnotationLink();
    this.setTakeoffTool();

    this.primaryDrawingFacade.linkLineItemAnnotationCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.activeCanvasService.clearNextTakeoff();
      this.drawingSnackbarService.toggleAnnotationLink(false);
      this.isSpinnerVisible = false;
    });

    this.primaryDrawingFacade.linkLineItemAnnotationFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.stateService.selectedAnnotationGroup$.pipe(takeUntilDestroyed()).subscribe((selectedAnnotationGroup) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    });

    this.stateService.selectedDrawing$.pipe(takeUntilDestroyed()).subscribe((selectedDrawing) => {
      this.activeDrawing = selectedDrawing;
    });

    this.primaryDrawingFacade.deleteTakeoffFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.primaryDrawingFacade.deleteTakeoffCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    //createRunOnTakeoffStarted
    this.primaryDrawingFacade.broadcastSetActiveTakeoff$.pipe(takeUntilDestroyed()).subscribe((takeoff) => {
      if (!(<any>takeoff).isInEditMode) {
        const takeoffTool = this.getTakeoffTool(takeoff.measureType, takeoff.itemDescription);
        this.canvasManager.setTakeoffTool(takeoffTool, this.estimateLineItemId);
      }
      this.takeoffAutomaticFittingService.initFittingsGeneration(takeoff.measureType, takeoff.isAssembly === true);
    });

    //resetOnTakeoffFinished
    this.primaryDrawingFacade.cancelTakeoffFromSplitTakeoff$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.canvasManager.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });

    //resetRunOnTakeoffQuantityCleared-Reset the current run when takeoff quantity is cleared
    this.primaryDrawingFacade.takeoffQuantityCleared$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.primaryDrawingFacade.activeTakeoff$))
      .subscribe(([_, takeoff]) => {
        const takeoffTool = this.getTakeoffTool(takeoff.measureType, takeoff.itemDescription);
        this.canvasManager.setTakeoffTool(takeoffTool, this.estimateLineItemId);
        this.takeoffAutomaticFittingService.clearSolutions();
      });

    //resetRunOnTakeoffMeasureChanged
    this.primaryDrawingFacade.broadcastChangeMeasureType$
      .pipe(withLatestFrom(this.primaryDrawingFacade.activeTakeoff$), takeUntilDestroyed())
      .subscribe(([action, takeoff]) => {
        if (!(<any>takeoff).isInEditMode) {
          const takeoffTool = this.getTakeoffTool(takeoff.measureType, takeoff.itemDescription);
          this.canvasManager.setTakeoffTool(takeoffTool, this.estimateLineItemId);
        }
        this.takeoffAutomaticFittingService.updateFittingsGeneration(action.payload.measureType);
      });

    this.primaryDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => {
        this.selectedEstimateLineItemId$.next(action.payload.selectedLineItemId);
      });

    this.stateService.currentAnnotation$
      .pipe(takeUntilDestroyed(), distinctUntilChanged())
      .subscribe((currentAnnotation) => {
        this.primaryDrawingFacade.setCurrentAnnotationGroup(currentAnnotation);
      });

    this.stateService.selectedEstimateId$
      .pipe(takeUntilDestroyed())
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.cancelRunCallBack: {
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledWithContextMenuUndoCancel = e.data.isExternal === false;
        const inProgressRunCancelledWithEscapeKey = e.data.isExternal === undefined && !!e.data.groupId;
        if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
          this.primaryDrawingFacade.cancelTakeoff();
        }
        break;
      }
    }
  }

  onActivateDrawingCompareMode(config: DrawingCompareConfig): void {
    this.isSpinnerVisible = true;
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = config;
  }

  onDeactivateDrawingCompareMode(): void {
    this.isDrawingCompareMode = false;
    this.drawingCompareConfig = undefined;
    this.isSpinnerVisible = false;
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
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

        const takeoffTool = this.getTakeoffTool(
          selectedLineItemToBeLinked.payload.lineItemType,
          selectedLineItemToBeLinked.payload.itemDescription
        );

        this.activeCanvasService.setNextTakeoff({
          takeoffId: this.selectedLineItemId,
          command: takeoffTool,
          isLinkToEstimatingStep: true,
          canDraw: false,
        });
        this.drawingSnackbarService.toggleAnnotationLink(true);
      });
  }

  private setTakeoffTool() {
    this.primaryDrawingFacade.activeTakeoff$
      .pipe(
        takeUntilDestroyed(),
        filter((activeTakeoff) => !!activeTakeoff)
      )
      .subscribe((activeTakeoff) => {
        if (!this.activeDrawing.isDigitalDrawing) {
          return;
        }
        const takeoffTool = this.getTakeoffTool(activeTakeoff.measureType, activeTakeoff.itemDescription);
        this.canvasManager.setTakeoffTool(takeoffTool, this.estimateLineItemId);
      });
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    this.primaryDrawingFacade.combinePrimaryDrawing();
    this.focusMainApplicationWindow();
  }

  private focusMainApplicationWindow() {
    window.open('', PRIMARY_APPLICATION_WINDOW_NAME).focus();
  }

  onAnnotationLinkBtnClicked() {
    this.isSpinnerVisible = true;

    let groupQuantities = this.annotationQuantityProcessor.getGroupQuantities(this.selectedAnnotationGroup);
    this.primaryDrawingFacade.linkLineItemAnnotation({
      estimateLineItemId: this.selectedLineItemId,
      annotationGroupId: this.selectedAnnotationGroup.id,
      estimateId: this.selectedAnnotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.selectedLineItemDescription,
      annotationSourceName: this.selectedAnnotationGroup.sourceName,
    });
  }

  onScaleChanged(scaleData) {
    if (scaleData.scaleMultiplier !== 1 && scaleData.scaleMultiplier !== Infinity) {
      this.primaryDrawingFacade.updateScale(scaleData.activeDrawing?.id, scaleData.scaleMultiplier);
    }
  }

  onAnnotationLinkCancelled() {
    this.activeCanvasService.clearNextTakeoff();
    this.drawingSnackbarService.toggleAnnotationLink(false);
  }

  onCanvasAnnotationsDeleted({ itemId, itemDescription, takeoffIdsToDelete, annotationGroupIdToDelete }) {
    this.primaryDrawingFacade.startDeleteTakeoff(itemId, annotationGroupIdToDelete, this.selectedEstimateId);
    this.isSpinnerVisible = true;
  }

  updateLineItemAnnotationGroup({ annotationGroup, countedCount, countedLength, idsToDelete }) {
    const annotationDetails = {
      annotationGroup: annotationGroup,
      countedCount: countedCount,
      countedLength: countedLength,
    };
    this.primaryDrawingFacade.updateLineItemByChangingAnnotationGroup(idsToDelete, annotationDetails);
  }

  private getTakeoffTool(measureType: ItemMeasureType | AnnotationGroupType, itemDescription: string): CanvasCommand {
    const takeoffTool =
      measureType === ItemMeasureType.Length || measureType === AnnotationGroupType.lengthTakeoff
        ? this.toolsProvider.lengthTakeoffAnnotation
        : this.toolsProvider.manualCountTakeoffAnnotation;

    takeoffTool.tool.itemDescription = itemDescription;

    return takeoffTool;
  }
}
