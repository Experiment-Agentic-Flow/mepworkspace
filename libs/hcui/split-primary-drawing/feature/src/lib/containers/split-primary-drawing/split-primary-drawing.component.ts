import { AfterViewInit, Component, HostListener } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
  DrawingCompareConfig,
  LegacyAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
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
export class SplitPrimaryDrawingComponent implements AfterViewInit {
  selectedEstimateLineItemId$: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  isSpinnerVisible = false;
  isDrawingCompareMode = false;
  isInRealignMode = false;
  drawingCompareConfig: DrawingCompareConfig;
  isPrimaryDrawingDisabled = false;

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

    this.prepareAnnotationLink();
    this.setRunOnTakeoffStarted();
    this.resetRunOnTakeoffFinished();
    this.resetRunOnTakeoffQuantityCleared();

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
      this.primaryDrawingFacade.cancelTakeoff();
    });

    this.primaryDrawingFacade.deleteTakeoffFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.primaryDrawingFacade.deleteTakeoffCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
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

    this.primaryDrawingFacade.broadcastedSetIsPrimaryDrawingDisabled$.pipe(takeUntilDestroyed()).subscribe((action) => {
      this.isPrimaryDrawingDisabled = action.payload.isPrimaryDrawingDisabled;
    });
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data?: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.primaryDrawingFacade.commitTakeoff();
        break;
      }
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
      case CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack: {
        const data = e.data as AnnotationGroupSaveObject[];
        this.saveAnnotationGroups(data);

        break;
      }
    }
  }

  private saveAnnotationGroups(allData: AnnotationGroupSaveObject[]) {
    // save linked groups individually and remember unlinked groups to batch save via primaryDrawingFacade
    const allUnlinkedData = allData.filter((data) => {
      const { annotationGroup } = data;
      if (!annotationGroup.estimateLineItemId) {
        return true; // unlinked
      }

      if (data.crudOperation === CrudOperation.save) {
        this.saveLinkedAnnotationGroup(annotationGroup);
      } else if (data.crudOperation === CrudOperation.delete) {
        this.onCanvasAnnotationsDeleted({
          annotationGroupIdToDelete: annotationGroup.id,
          itemDescription: annotationGroup.description,
          itemId: annotationGroup.estimateLineItemId,
          takeoffIdsToDelete: [],
        });
      }

      return false; // linked;
    });

    if (allUnlinkedData.length > 0) {
      this.primaryDrawingFacade.saveAnnotationGroups(allUnlinkedData);
    }
  }

  private saveLinkedAnnotationGroup(annotationGroup: LegacyAnnotationGroup) {
    const qty = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup as AnnotationGroup);
    this.updateLineItemAnnotationGroup({
      annotationGroup: annotationGroup as AnnotationGroup,
      countedCount: qty.countedCount,
      countedLength: qty.countedLength,
      idsToDelete: [],
    });
  }

  onActivateDrawingCompareMode(event: {config: DrawingCompareConfig, realignMode: boolean}): void {
    this.isSpinnerVisible = true;
    this.isDrawingCompareMode = true;
    this.drawingCompareConfig = event.config;
    this.primaryDrawingFacade.toggleTakeoff(true);
    if (event.realignMode) {
      this.isInRealignMode = true;
    }
  }

  onDeactivateDrawingCompareMode(): void {
    this.isDrawingCompareMode = false;
    this.isInRealignMode = false;
    this.drawingCompareConfig = undefined;
    this.isSpinnerVisible = false;
    this.primaryDrawingFacade.toggleTakeoff(false);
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

  private setRunOnTakeoffStarted() {
    this.primaryDrawingFacade.activeTakeoff$
      .pipe(
        takeUntilDestroyed(),
        filter((activeTakeoff) => !!activeTakeoff && activeTakeoff?.mode === TakeoffMode.Add)
      )
      .subscribe((activeTakeoff) => {
        this.estimateLineItemId = activeTakeoff.estimateLineItemId;
        this.setTakeoffTool(activeTakeoff.measureType, activeTakeoff.itemDescription);

        this.takeoffAutomaticFittingService.initFittingsGeneration(
          activeTakeoff.measureType,
          activeTakeoff.isAssembly === true
        );
      });
  }

  private resetRunOnTakeoffFinished() {
    this.primaryDrawingFacade.finishTakeoffFromSplitTakeoff$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.canvasManager.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private resetRunOnTakeoffQuantityCleared() {
    this.primaryDrawingFacade.takeoffQuantityCleared$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.primaryDrawingFacade.activeTakeoff$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.measureType, takeoff.itemDescription);
        this.takeoffAutomaticFittingService.clearSolutions();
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

  onAnnotationLinkCancelled() {
    this.activeCanvasService.clearNextTakeoff();
    this.drawingSnackbarService.toggleAnnotationLink(false);
    this.primaryDrawingFacade.cancelLinkAnnotation();
  }

  onScaleChanged(scaleData) {
    if (scaleData.scaleMultiplier !== 1 && scaleData.scaleMultiplier !== Infinity) {
      this.primaryDrawingFacade.updateScale(scaleData.activeDrawing?.id, scaleData.scaleMultiplier);
    }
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

  private setTakeoffTool(measureType: ItemMeasureType, itemDescription: string) {
    if (!this.activeDrawing.isDigitalDrawing) {
      return;
    }

    const takeoffTool = this.getTakeoffTool(measureType, itemDescription);
    this.canvasManager.setTakeoffTool(takeoffTool, this.estimateLineItemId);
  }

  private getTakeoffTool(measureType: ItemMeasureType | AnnotationGroupType, itemDescription: string): CanvasCommand {
    const takeoffTool =
      measureType === ItemMeasureType.Length || measureType === AnnotationGroupType.lengthTakeoff
        ? this.toolsProvider.lengthTakeoffAnnotation
        : this.toolsProvider.manualCountTakeoffAnnotation;

    takeoffTool.tool.itemDescription = itemDescription;

    return takeoffTool;
  }

  ngAfterViewInit() {
    //After the view is initialized we broadcast true to stop the spinner in the primary application
    this.primaryDrawingFacade.setIsPrimaryDrawingLoaded(true);
  }
}
