import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationWith,
  AreaTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { QuantitiesUnitTypeMapping } from '../../assets/default-data/quantities-unit-type-mapping';
import { QuantityNames } from '../../assets/default-data/quantity-names';

@Component({
  selector: 'mep-quantity-takeoff-container',
  templateUrl: './quantity-takeoff-container.component.html',
  styleUrls: ['./quantity-takeoff-container.component.scss'],
  standalone: false
})
export class TakeoffContainerComponent implements OnInit {
  @ViewChildren(SplitAreaDirective) splitArea: QueryList<SplitAreaDirective>;
  @ViewChild(SplitComponent) splitComponent: SplitComponent;

  defaultCanvasSplit = 100;
  defaultBottomPanelSplit = 10;
  bottomPanelSplitSize: number;
  canvasSplitSize: number;
  splitSizeStorageKey = 'quantity_takeoff_manager_split_size';
  isSplitDisabled = false;
  isBottomPanelOpen = false;
  isNewTakeoffInProgress = false;
  unsubscribe$ = new Subject<void>();
  selectedEstimateId = null;
  selectedDrawingId = null;
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  private activeQuantityTakeoffId: string;
  isAnnotationTypeChanged: boolean;
  quantitiesResolvedWithAnnotation = false;
  show3DViewer = true;
  selectedTakeoffId$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  showIframeHider: boolean;
  showBottomPanel$ = this.autocountFacade.activeContextRequiresCanvas$.pipe(
    map((autocountContextRequiresCanvas) => {
      return !autocountContextRequiresCanvas;
    })
  );
  imageURL: string;
  newGridHeight: number;

  constructor(
    private annotationsApi: AnnotationsApi,
    private autocountFacade: AutocountFacade,
    private canvasManager: CanvasManager,
    private localStorageService: LocalStorageService,
    private quantitiesUnitTypeMapping: QuantitiesUnitTypeMapping,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService
  ) {
    this.handleCancelRunSuccess();

    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(takeUntilDestroyed())
      .subscribe((data) => {
        if (
          data.groupsToCreate.length === 1 &&
          data.groupsToUpdate.length === 0 &&
          data.groupIdsToDelete.length === 0
        ) {
          const groupToCreate = data.groupsToCreate[0];

          // Update area annotation quantity takeoff state
          this.updateTakeoffWithAreaAnnotation(groupToCreate as AnnotationGroup<AreaTakeoffAnnotation>);

          // Save committed annotation group to state
          this.quantityTakeoffItemQuantitiesFacade.commitAnnotationGroup(groupToCreate);

          this.quantitiesResolvedWithAnnotation = true;
          this.quantityTakeoffFacade.quantityResolved(this.activeQuantity.name);
        } else {
          this.annotationsApi.persistGroups(data);
        }
      });
  }

  ngOnInit(): void {
    this.getLatestSplitSize();

    this.stateService.selectedEstimateId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.stateService.activeDrawingId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((drawingId) => (this.selectedDrawingId = drawingId));
    this.set3DViewerStatus();
    // Takeoff / Annotations orchestration streams. Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.onTakeoffStarted();
    this.createRunOnQuantityFieldChanged();
    this.resetOnTakeoffFinished();
    this.resetOnQuantityCleared();
    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();
  }

  ngOnDestroy(): void {
    this.quantityTakeoffManagerFacade.clearDrawingSelection();
    this.unsubscribe$.next();
  }

  private onTakeoffStarted() {
    this.quantityTakeoffFacade.quantityTakeoffStarted$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((quantityTakeoff) => {
        this.isNewTakeoffInProgress = true;
        this.canvasManager.cancelRun(true);
      });
  }

  private createRunOnQuantityFieldChanged() {
    this.quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$
      .pipe(
        filter((activeQuantity) => !!activeQuantity),
        withLatestFrom(this.quantityTakeoffFacade.quantityTakeoffItem$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([activeQuantity, takeoff]) => {
        this.activeQuantity = activeQuantity;
        this.activeQuantityTakeoffId = Guid.create().toString();

        this.setTakeoffTool();
      });
  }

  private resetOnTakeoffFinished() {
    this.quantityTakeoffFacade.quantityTakeoffCancelled$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.quantitiesResolvedWithAnnotation) {
        // Reload annotations for drawing to remove the unsaved annotations
        this.stateService.loadAnnotationsForDrawing(this.selectedDrawingId);
      }
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);
      this.quantitiesResolvedWithAnnotation = false;
    });

    this.quantityTakeoffFacade.quantityTakeoffCommitted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);
      this.quantitiesResolvedWithAnnotation = false;
    });

    this.quantityTakeoffFacade.quantityTakeoffPanelOpened$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isPanelOpen: boolean) => {
        this.onPanelOpenStateChange(isPanelOpen);
      });
  }

  private resetOnQuantityCleared() {
    this.quantityTakeoffItemQuantitiesFacade.quantityValueCleared$
      .pipe(
        filter((quantity) => !!quantity),
        withLatestFrom(this.quantityTakeoffFacade.quantityTakeoffItem$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([quantity, takeoff]) => {
        if (this.activeQuantity.name === quantity.quantityName) {
          this.activeQuantityTakeoffId = Guid.create().toString();
          this.setTakeoffTool();
        }
      });
  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$
      .pipe(
        filter((qty) => Boolean(qty?.countedCount && this.activeQuantity)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((qty) => {
        if (this.quantitiesUnitTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
          this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedCount,
          });
        }
      });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotationLinkedQty$
      .pipe(
        filter((qty) => Boolean(qty?.countedLength && this.activeQuantity)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((qty) => {
        if (this.quantitiesUnitTypeMapping.lengthTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
          this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedLength,
          });
        }
      });
  }

  private setTakeoffTool() {
    const annotationGroupType = this.getAnnotationGroupTypeFromQuantityAnnotationType(
      this.activeQuantity.annotationType
    );

    if (annotationGroupType) {
      this.sharedGraphicalTakeoffApi.startTakeoff({
        takeoffId: this.activeQuantityTakeoffId,
        itemDescription: undefined,
        annotationGroupType,
        isLinkToEstimatingStep: false,
        canDraw: true,
      });
    }
  }

  private getAnnotationGroupTypeFromQuantityAnnotationType(annotationType: QuantityAnnotationType) {
    switch (annotationType) {
      case 'count': {
        return AnnotationGroupType.manualCountTakeoff;
      }
      case 'length': {
        return AnnotationGroupType.lengthTakeoff;
      }
      case 'area': {
        return AnnotationGroupType.areaTakeoff;
      }
    }
  }

  onDragStart() {
    this.showIframeHider = true;
  }

  onDragEnd(e: { sizes: number[] }) {
    this.showIframeHider = false;
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
    this.newGridHeight = e.sizes[1];
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntilDestroyed()).subscribe((data) => {
      // Checking for if the user has:
      // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
      // B. pressed the cancel shortcut key during an active run
      // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
      const runCancelledFromCanvas = data.isExternal === false || (data.isExternal === undefined && !!data.groupId);
      const runResetFromQuantityTakeoff = data.isExternal === true && !!data.groupId;

      if (runResetFromQuantityTakeoff) {
        this.quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId(data.groupId);
      }

      if (runCancelledFromCanvas && this.isNewTakeoffInProgress) {
        this.quantityTakeoffFacade.cancelQuantityTakeoff();
      }
    });
  }

  updateTakeoffWithAreaAnnotation(annotationGroup: AnnotationGroup<AnnotationWith<'area'>>) {
    if (this.activeQuantity.annotationType === 'area') {
      if (this.quantitiesUnitTypeMapping.areaTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
        this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].area,
          annotationId: annotationGroup.id,
        });
      } else if (
        this.quantitiesUnitTypeMapping.perimeterTypesQuantities.includes(QuantityNames[this.activeQuantity.name])
      ) {
        this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].length,
          annotationId: annotationGroup.id,
        });
      }
    }
  }

  private getLatestSplitSize() {
    const previousSplitSize = this.localStorageService.get<number>(this.splitSizeStorageKey);
    this.canvasSplitSize = previousSplitSize ? 100 - previousSplitSize : this.defaultCanvasSplit;
    this.bottomPanelSplitSize = previousSplitSize ? previousSplitSize : this.defaultBottomPanelSplit;
    this.isSplitDisabled = false;
  }

  onPanelOpenStateChange(isPanelOpen: boolean) {
    if (isPanelOpen) {
      this.isSplitDisabled = isPanelOpen;
      this.collapseBottomPanel();
    } else {
      this.isSplitDisabled = isPanelOpen;
      this.expandBottomPanel();
    }
  }

  selectedTakeoffIdFromGrid(id: string) {
    this.selectedTakeoffId$.next(id);
  }

  private collapseBottomPanel() {
    this.isBottomPanelOpen = false;
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'pixel';
      this.bottomPanelSplitSize = 46;
    }
  }

  private expandBottomPanel() {
    this.isBottomPanelOpen = true;
    if (this.splitArea && this.splitComponent) {
      this.splitComponent.unit = 'percent';
      this.getLatestSplitSize();
    }
  }

  private set3DViewerStatus() {
    this.quantityTakeoffManagerFacade.isDrawingSelected$.pipe(take(1)).subscribe((isDrawingSelected) => {
      this.show3DViewer = !isDrawingSelected;
      this.getImageURL();
    });
  }
  floatingButtonClicked() {
    this.show3DViewer = !this.show3DViewer;
    this.getImageURL();
  }

  getImageURL() {
    this.imageURL = this.show3DViewer ? 'assets/images/SegmentedSwitch_3D.svg' : 'assets/images/SegmentedSwitch_2D.svg';
  }
}
