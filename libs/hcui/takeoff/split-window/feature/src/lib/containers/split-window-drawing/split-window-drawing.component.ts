import { AfterViewInit, Component, HostListener, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitWindowDrawingFacade,
} from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { BehaviorSubject, distinctUntilChanged, filter, withLatestFrom } from 'rxjs';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-window-drawing',
  templateUrl: './split-window-drawing.component.html',
  styleUrls: ['./split-window-drawing.component.scss'],
  providers: [TakeoffAutomaticFittingService],
  standalone: false,
})
export class SplitWindowDrawingComponent implements AfterViewInit {
  selectedEstimateLineItemId$: BehaviorSubject<string> = new BehaviorSubject<string>(null);
  isSpinnerVisible = false;
  readonly isDrawingCompareAlignmentInProgress = this.drawingCompareApi.isAlignmentInProgress;
  isPrimaryDrawingDisabled = false;

  private selectedLineItemId: string;
  private selectedLineItemDescription: string;
  private selectedAnnotationGroup: AnnotationGroup;
  private activeDrawing: Drawing;
  private estimateLineItemId: string;

  private drawingsApi = inject(DrawingsApi);
  constructor(
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationsApi: AnnotationsApi,
    private drawingCompareApi: DrawingCompareApi,
    private mepDialogService: MepDialogService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade,
    private stateService: PrimaryDrawingStateService,
    private takeoffAutomaticFittingService: TakeoffAutomaticFittingService,
    public drawingSnackbarService: DrawingCanvasSnackbarService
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

    if (window['stateOptions'] && window['stateOptions'].selectedDrawingId) {
      this.drawingsApi.selectDrawing(window['stateOptions'].selectedDrawingId);
    }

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

    this.stateService.selectedDrawing$
      .pipe(takeUntilDestroyed(), withLatestFrom(this.sharedGraphicalTakeoffApi.multiPageRunInfo$))
      .subscribe(([selectedDrawing, multiPageRunInfo]) => {
        this.activeDrawing = selectedDrawing;
        if (multiPageRunInfo == null) {
          this.splitWindowDrawingFacade.cancelTakeoff();
        }
        this.splitWindowDrawingFacade.selectDrawing(selectedDrawing?.id);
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

    this.annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$
      .pipe(takeUntilDestroyed())
      .subscribe((groupToDelete) => {
        const deleteDialog = this.mepDialogService.deleteConfirmation();
        deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
          if (deleteConfirmed) {
            this.deleteLinkedAnnotationGroup(groupToDelete);
          }
        });
      });

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntilDestroyed())
      .subscribe((data) => {
        if (data.groupsToCreate.length >= 1 && data.groupsToUpdate.length === 0 && data.groupIdsToDelete.length === 0) {
          this.splitWindowDrawingFacade.commitTakeoff(data.groupsToCreate);
        } else {
          this.saveAnnotationGroups(data);
        }
      });

    this.splitWindowDrawingFacade.broadcastEndRunThroughCanvasManager$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.sharedGraphicalTakeoffApi.endRun();
    });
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

  private saveAnnotationGroups(allData: AnnotationGroupPersistenceData) {
    // save linked groups individually and remember unlinked groups to batch save via AnnotationsFacade
    const unlinkedPersistenceData: AnnotationGroupPersistenceData = {
      groupsToCreate: [],
      groupsToUpdate: [],
      groupIdsToDelete: allData.groupIdsToDelete, // at the moment this only includes unlinked groups (linked groups are handled via prompt with confirmation)
      takeoffIdsToDelete: [],
      actionType: allData.actionType,
    };

    const updateLineItemsAnnotationGroupsBatch: {
      annotationGroup: AnnotationGroup;
      idsToDelete: string[];
      actionType?: any;
      qty: Quantities;
    }[] = [];

    allData.groupsToCreate.forEach((groupToCreate) => {
      if (groupToCreate.estimateLineItemId) {
        updateLineItemsAnnotationGroupsBatch.push({
          annotationGroup: groupToCreate,
          idsToDelete: allData.takeoffIdsToDelete,
          actionType: allData.actionType,
          qty: this.annotationQuantityProcessor.getGroupQuantities(groupToCreate),
        });
      } else {
        unlinkedPersistenceData.groupsToCreate.push(groupToCreate);
      }
    });

    allData.groupsToUpdate.forEach((groupToUpdate) => {
      if (groupToUpdate.estimateLineItemId) {
        updateLineItemsAnnotationGroupsBatch.push({
          annotationGroup: groupToUpdate,
          idsToDelete: allData.takeoffIdsToDelete,
          actionType: allData.actionType,
          qty: this.annotationQuantityProcessor.getGroupQuantities(groupToUpdate),
        });
      } else {
        unlinkedPersistenceData.groupsToUpdate.push(groupToUpdate);
      }
    });

    this.updateLineItemsAnnotationGroups(updateLineItemsAnnotationGroupsBatch);
    this.annotationsApi.persistGroups(unlinkedPersistenceData);
  }

  private deleteLinkedAnnotationGroup(annotationGroup: AnnotationGroup) {
    this.splitWindowDrawingFacade.startDeleteTakeoff(
      [annotationGroup.estimateLineItemId],
      [annotationGroup.id],
      annotationGroup.estimateId
    );
    this.isSpinnerVisible = true;
  }

  onActivateDrawingCompareMode(): void {
    this.isSpinnerVisible = true;
    this.splitWindowDrawingFacade.toggleTakeoff(true);
  }

  onDeactivateDrawingCompareMode(): void {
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
      annotationGroupId: this.selectedAnnotationGroup.multiPageId
        ? this.selectedAnnotationGroup.multiPageId
        : this.selectedAnnotationGroup.id,
      estimateId: this.selectedAnnotationGroup.estimateId,
      count: groupQuantities.countedCount,
      length: groupQuantities.countedLength,
      itemDescription: this.selectedLineItemDescription,
      annotationSourceName: this.selectedAnnotationGroup.sourceName,
      drawingId: this.selectedAnnotationGroup.drawingId,
    });
  }

  onAnnotationLinkCancelled() {
    this.sharedGraphicalTakeoffApi.clearTakeoffInProgress();
    this.drawingSnackbarService.toggleAnnotationLink(false);
    this.splitWindowDrawingFacade.cancelLinkAnnotation();
  }

  private updateLineItemsAnnotationGroups(
    updateLineItemsAnnotationGroupsBatch: {
      annotationGroup: AnnotationGroup;
      idsToDelete: string[];
      actionType?: any;
      qty: Quantities;
    }[]
  ) {
    const batchToSend: {
      itemIds: string[];
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
      actionType: ActionType;
    }[] = [];

    updateLineItemsAnnotationGroupsBatch.forEach((data) => {
      batchToSend.push({
        itemIds: data.idsToDelete,
        annotationDetails: {
          annotationGroup: data.annotationGroup,
          countedCount: data.qty.countedCount,
          countedLength: data.qty.countedLength,
        },
        actionType: data.actionType,
      });
    });
    this.splitWindowDrawingFacade.updateLineItemsByChangingAnnotationGroups(batchToSend);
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
