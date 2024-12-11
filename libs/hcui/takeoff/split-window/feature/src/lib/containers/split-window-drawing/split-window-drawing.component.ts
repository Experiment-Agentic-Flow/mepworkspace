import { AfterViewInit, Component, HostListener } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitWindowDrawingFacade,
} from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { BehaviorSubject, distinctUntilChanged, filter, withLatestFrom } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';

@Component({
  selector: 'mep-split-window-drawing',
  templateUrl: './split-window-drawing.component.html',
  styleUrls: ['./split-window-drawing.component.scss'],
  providers: [TakeoffAutomaticFittingService],
})
export class SplitWindowDrawingComponent implements AfterViewInit {
  selectedEstimateLineItemId$: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  isSpinnerVisible = false;
  isPrimaryDrawingDisabled = false;

  private selectedLineItemId: string;
  private selectedLineItemDescription: string;
  private selectedAnnotationGroup: AnnotationGroup;
  private activeDrawing: Drawing;
  private estimateLineItemId: string;

  readonly DrawingCompareContextType = DrawingCompareContextType;
  readonly drawingCompareMode = this.drawingCompareApi.activeContext;

  constructor(
    private splitWindowDrawingFacade: SplitWindowDrawingFacade,
    public drawingSnackbarService: DrawingCanvasSnackbarService,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private stateService: PrimaryDrawingStateService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private takeoffAutomaticFittingService: TakeoffAutomaticFittingService,
    private annotationsApi: AnnotationsApi,
    private drawingCompareApi: DrawingCompareApi
  ) {
    this.splitWindowDrawingFacade.setIsWindowDrawingDetached();

    this.splitWindowDrawingFacade.isWindowDrawingDetached$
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
    this.handleCancelRunSuccess();

    this.splitWindowDrawingFacade.linkLineItemAnnotationCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
      this.drawingSnackbarService.toggleAnnotationLink(false);
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.linkLineItemAnnotationFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.stateService.selectedAnnotationGroup$.pipe(takeUntilDestroyed()).subscribe((selectedAnnotationGroup) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
    });

    this.stateService.selectedDrawing$.pipe(takeUntilDestroyed()).subscribe((selectedDrawing) => {
      this.activeDrawing = selectedDrawing;
      this.splitWindowDrawingFacade.cancelTakeoff();
    });

    this.splitWindowDrawingFacade.deleteTakeoffFailed$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.deleteTakeoffCompleted$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isSpinnerVisible = false;
    });

    this.splitWindowDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => {
        this.selectedEstimateLineItemId$.next(action.payload.selectedLineItemId);
      });

    this.stateService.currentAnnotation$
      .pipe(takeUntilDestroyed(), distinctUntilChanged())
      .subscribe((currentAnnotation) => {
        this.splitWindowDrawingFacade.setCurrentAnnotationGroup(currentAnnotation);
      });

    this.splitWindowDrawingFacade.broadcastedSetIsWindowDrawingDisabled$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => {
        this.isPrimaryDrawingDisabled = action.isWindowDrawingDisabled;
      });

    this.annotationsApi.deleteLinkedGroupConfirmed$.pipe(takeUntilDestroyed()).subscribe((annotationGroupToDelete) => {
      this.deleteLinkedAnnotationGroup(annotationGroupToDelete);
    });
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data?: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        this.splitWindowDrawingFacade.commitTakeoff();
        break;
      }
      case CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack: {
        const data = e.data as AnnotationGroupSaveObject[];
        this.saveAnnotationGroups(data);

        break;
      }
    }
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntilDestroyed()).subscribe((data) => {
      // Checking for if the user has:
      // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
      // B. pressed the cancel shortcut key during an active run
      // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
      const runCancelledWithContextMenuUndoCancel = data.isExternal === false;
      const inProgressRunCancelledWithEscapeKey = data.isExternal === undefined && !!data.groupId;
      if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
        this.splitWindowDrawingFacade.cancelTakeoff();
      }
    });
  }

  private saveAnnotationGroups(allData: AnnotationGroupSaveObject[]) {
    // save linked groups individually and remember unlinked groups to batch save via splitWindowDrawingFacade
    const allUnlinkedData = allData.filter((data) => {
      const { annotationGroup } = data;
      if (!annotationGroup.estimateLineItemId) {
        return true; // unlinked
      }

      if (data.crudOperation === CrudOperation.save) {
        this.saveLinkedAnnotationGroup(annotationGroup);
      } else if (data.crudOperation === CrudOperation.delete) {
        this.deleteLinkedAnnotationGroup(annotationGroup);
      }

      return false; // linked;
    });

    if (allUnlinkedData.length > 0) {
      this.splitWindowDrawingFacade.saveAnnotationGroups(allUnlinkedData);
    }
  }

  private saveLinkedAnnotationGroup(annotationGroup: AnnotationGroup) {
    const qty = this.annotationQuantityProcessor.getGroupQuantities(annotationGroup as AnnotationGroup);
    this.updateLineItemAnnotationGroup({
      annotationGroup: annotationGroup as AnnotationGroup,
      countedCount: qty.countedCount,
      countedLength: qty.countedLength,
      idsToDelete: [],
    });
  }

  private deleteLinkedAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.splitWindowDrawingFacade.startDeleteTakeoff(
      annotationGroup.estimateLineItemId,
      annotationGroup.id,
      annotationGroup.estimateId
    );
    this.isSpinnerVisible = true;
  }

  onActivateDrawingCompareMode(): void {
    this.isSpinnerVisible = true;
    this.splitWindowDrawingFacade.toggleTakeoff(true);
  }

  onDeactivateDrawingCompareMode(): void {
    this.drawingCompareApi.setDrawingCompareAlignmentMode(DrawingCompareContextType.Setup);
    this.drawingCompareApi.setDrawingCompareConfig(null);
    this.isSpinnerVisible = false;
    this.splitWindowDrawingFacade.toggleTakeoff(false);
  }

  onToggleSpinner(value: boolean) {
    this.isSpinnerVisible = value;
  }

  private prepareAnnotationLink() {
    this.splitWindowDrawingFacade.selectedLineItemToBeLinked$
      .pipe(
        takeUntilDestroyed(),
        filter((selectedLineItemToBeLinked) => !!selectedLineItemToBeLinked)
      )
      .subscribe((selectedLineItemToBeLinked) => {
        this.selectedLineItemId = selectedLineItemToBeLinked.payload.selectedLineItemId;
        this.selectedLineItemDescription = selectedLineItemToBeLinked.payload.itemDescription;

        const annotationGroupType = this.getTakeoffAnnotationGroupType(selectedLineItemToBeLinked.payload.lineItemType);

        this.sharedGraphicalTakeoffApi.startTakeoff({
          takeoffId: this.selectedLineItemId,
          itemDescription: this.selectedLineItemDescription,
          annotationGroupType,
          isLinkToEstimatingStep: true,
          canDraw: false,
        });
        this.drawingSnackbarService.toggleAnnotationLink(true);
      });
  }

  private setRunOnTakeoffStarted() {
    this.splitWindowDrawingFacade.activeTakeoff$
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
    this.splitWindowDrawingFacade.finishTakeoffFromSplitTakeoff$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.cancelRun(true);
      this.takeoffAutomaticFittingService.finalizeFittingGeneration();
    });
  }

  private resetRunOnTakeoffQuantityCleared() {
    this.splitWindowDrawingFacade.takeoffQuantityCleared$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.splitWindowDrawingFacade.activeTakeoff$))
      .subscribe(([_, takeoff]) => {
        this.setTakeoffTool(takeoff.measureType, takeoff.itemDescription);
        this.takeoffAutomaticFittingService.clearSolutions();
      });
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler() {
    this.splitWindowDrawingFacade.combineWindowDrawing();
    this.focusMainApplicationWindow();
  }

  private focusMainApplicationWindow() {
    window.open('', PRIMARY_APPLICATION_WINDOW_NAME).focus();
  }

  onAnnotationLinkBtnClicked() {
    this.isSpinnerVisible = true;

    let groupQuantities = this.annotationQuantityProcessor.getGroupQuantities(this.selectedAnnotationGroup);
    this.splitWindowDrawingFacade.linkLineItemAnnotation({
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
    this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
    this.drawingSnackbarService.toggleAnnotationLink(false);
    this.splitWindowDrawingFacade.cancelLinkAnnotation();
  }

  onScaleChanged(scaleData) {
    if (scaleData.scaleMultiplier !== 1 && scaleData.scaleMultiplier !== Infinity) {
      this.splitWindowDrawingFacade.updateScale(scaleData.activeDrawing?.id, scaleData.scaleMultiplier);
    }
  }

  updateLineItemAnnotationGroup({ annotationGroup, countedCount, countedLength, idsToDelete }) {
    const annotationDetails = {
      annotationGroup: annotationGroup,
      countedCount: countedCount,
      countedLength: countedLength,
    };
    this.splitWindowDrawingFacade.updateLineItemByChangingAnnotationGroup(idsToDelete, annotationDetails);
  }

  private setTakeoffTool(measureType: ItemMeasureType, itemDescription: string) {
    if (!this.activeDrawing.isDigitalDrawing) {
      return;
    }

    const annotationGroupType = this.getTakeoffAnnotationGroupType(measureType);
    this.sharedGraphicalTakeoffApi.startTakeoff({
      takeoffId: this.estimateLineItemId,
      itemDescription,
      annotationGroupType,
      isLinkToEstimatingStep: false,
      canDraw: true,
    });
  }

  private getTakeoffAnnotationGroupType(measureType: ItemMeasureType | AnnotationGroupType) {
    const takeoffTool =
      measureType === ItemMeasureType.Length || measureType === AnnotationGroupType.lengthTakeoff
        ? AnnotationGroupType.lengthTakeoff
        : AnnotationGroupType.manualCountTakeoff;

    return takeoffTool;
  }

  ngAfterViewInit() {
    //After the view is initialized we broadcast true to stop the spinner in the primary application
    this.splitWindowDrawingFacade.setIsWindowDrawingLoaded(true);
  }
}
