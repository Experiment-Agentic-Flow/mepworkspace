import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { BehaviorSubject, Subject } from 'rxjs';
import { distinctUntilChanged, filter, skipWhile, switchMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../../components/takeoff-item-grid/configuration/takeoff-item-grid-config';
import { CrudOperation, LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Guid } from 'guid-typescript';
import { QuantityTakeoffItemQuantities } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-quantity-takeoff-container',
  templateUrl: './quantity-takeoff-container.component.html',
  styleUrls: ['./quantity-takeoff-container.component.scss'],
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
  unsubscribe$ = new Subject();
  selectedEstimateId = null;
  selectedDrawingId = null;
  activeQuantity: { name: string; annotationType: string };
  activeQuantityTakeoffId: string;
  isAnnotationTypeChanged: boolean;
  estimateLineItemId = null;
  activeQuantityChanged = false;
  quantitiesResolvedWithAnnotation = false;
  show3DViewer = false;
  selectedTakeoffId$: BehaviorSubject<string> = new BehaviorSubject(undefined);

  constructor(
    private localStorageService: LocalStorageService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private stateService: StateService
  ) { }

  ngOnInit(): void {
    this.getLatestSplitSize();

    this.stateService.selectedEstimateId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.stateService.activeDrawingId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((drawingId) => (this.selectedDrawingId = drawingId));

    // Takeoff / Annotations orchestration streams. Alternatively these could be handled via graphical orchestration effects rather than here within the container
    this.onTakeoffStarted();
    this.createRunOnQuantityFieldChanged();
    this.resetOnTakeoffFinished();
    this.updateTakeoffCountOnAnnotationDrawn();
    this.updateTakeoffLengthOnAnnotationDrawn();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private onTakeoffStarted() {
    this.quantityTakeoffFacade.quantityTakeoffStarted$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((quantityTakeoff) => {
        this.isNewTakeoffInProgress = true;
        this.stateService.resetCurrentTakeoff();
        this.estimateLineItemId = quantityTakeoff.id;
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
        this.stateService.resetCurrentTakeoff();

        this.activeQuantityChanged = true;
        this.activeQuantity = activeQuantity;
        this.activeQuantityTakeoffId = Guid.create().toString();

        setTimeout(() => {
          this.createAnnotationGroup(this.activeQuantityTakeoffId, takeoff.itemDescription);
        });
      });
  }

  private resetOnTakeoffFinished() {
    this.quantityTakeoffFacade.quantityTakeoffCancelled$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.quantitiesResolvedWithAnnotation) {
        this.deleteCancelledTakeoffItemAnnotations();
      }
      this.isNewTakeoffInProgress = false;
      this.stateService.resetCurrentTakeoff();
      this.estimateLineItemId = undefined;
      this.quantitiesResolvedWithAnnotation = false;
    });

    this.quantityTakeoffFacade.quantityTakeoffCommitted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isNewTakeoffInProgress = false;
      this.stateService.resetCurrentTakeoff();
      this.quantitiesResolvedWithAnnotation = false;
    });

    this.quantityTakeoffFacade.quantityTakeoffPanelOpened$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isPanelOpen: boolean) => {
        this.onPanelOpenStateChange(isPanelOpen);
      });
  }

  private deleteCancelledTakeoffItemAnnotations() {
    this.quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$
      .pipe(take(1))
      .subscribe((takeoffQuantities) => {
        const quantitiesWithAnnotation =
          Object.values(takeoffQuantities).filter(
            (value) =>
              value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
          );
          if(quantitiesWithAnnotation){
            const quantityTakeoffId = quantitiesWithAnnotation.map(quantity => quantity.quantityTakeoffId);
            this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffId);
          }
      });

  }

  private updateTakeoffCountOnAnnotationDrawn() {
    this.stateService.currentAnnotation$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        switchMap(() => {
          return this.stateService.currentAnnotationQuantities$.pipe(
            skipWhile((quantity: any) => !quantity || quantity.countedCount === 0) // start processing only once a count exists
          );
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantity: { countedCount }) => {
        if (this.activeQuantity.name === ColumnNames.count) {
          this.quantityTakeoffFacade.updateQuantityTakeoffCount({ quantityTakeoffId: this.activeQuantityTakeoffId, value: quantity.countedCount });
        }
      });
  }

  private updateTakeoffLengthOnAnnotationDrawn() {
    this.stateService.currentAnnotation$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        switchMap(() => {
          return this.stateService.currentAnnotationQuantities$.pipe(
            skipWhile((quantity: any) => !quantity || quantity.countedLength === 0) // start processing only once a length exists
          );
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantity: { countedLength }) => {
        if (this.activeQuantity.name === ColumnNames.width) {
          this.quantityTakeoffFacade.updateQuantityTakeoffWidth({ quantityTakeoffId: this.activeQuantityTakeoffId, value: quantity.countedLength });
        } else if (this.activeQuantity.name === ColumnNames.height) {
          this.quantityTakeoffFacade.updateQuantityTakeoffHeight({ quantityTakeoffId: this.activeQuantityTakeoffId, value: quantity.countedLength });
        }
      });
  }

  private createAnnotationGroup(takeoffItemId: string, description: string) {
    this.activeQuantityChanged = false;

    this.stateService.createAnnotationGroup({
      drawingId: this.selectedDrawingId,
      estimateId: this.selectedEstimateId,
      estimateLineItemId: this.estimateLineItemId,
      measureType: this.activeQuantity.annotationType,
      takeoffItemId,
      description,
    });
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack:
        // Update area annotation quantity takeoff state
        this.updateTakeoffWithAreaAnnotation(e.data);

        // Save annotation group
        this.saveAnnotationGroup(e.data);

        this.quantitiesResolvedWithAnnotation = true;
        this.quantityTakeoffFacade.quantityResolved(this.activeQuantity.name);
        break;

      case CANVAS_CALLBACK_NAME.cancelRunCallBack:
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledWithContextMenuUndoCancel = e.data.isExternal === false;
        const inProgressRunCancelledWithEscapeKey = e.data.isExternal === undefined && !!e.data.groupId;
        const inCompletedAnnotation =
          (e.data.isExternal === null || runCancelledWithContextMenuUndoCancel) && !!e.data.groupId;

        if (inCompletedAnnotation) {
          this.quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId(e.data.groupId);
        }

        if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
          if (this.isNewTakeoffInProgress && !this.activeQuantityChanged) {
            this.quantityTakeoffFacade.cancelQuantityTakeoff();
          }
        }
        this.activeQuantityChanged = false;
        break;
    }
  }

  updateTakeoffWithAreaAnnotation(annotationGroup: LegacyAnnotationGroup) {
    if (this.activeQuantity.annotationType === 'area') {
      if (this.activeQuantity.name === ColumnNames.perimeter) {
        this.quantityTakeoffItemQuantitiesFacade.perimeterUpdated({
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].length,
          annotationId: annotationGroup.id,
        });
      } else if (this.activeQuantity.name === ColumnNames.elementSurfaceArea) {
        this.quantityTakeoffItemQuantitiesFacade.elementSurfaceAreaUpdated({
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].area,
          annotationId: annotationGroup.id,
        });
      }
    }
  }

  private saveAnnotationGroup(group: LegacyAnnotationGroup) {
    let annotationGroup = group;
    annotationGroup.estimateLineItemId = this.activeQuantityTakeoffId;
    annotationGroup.annotations.forEach((annotation) => {
      annotation.takeoffId = this.activeQuantityTakeoffId;
    });

    this.stateService.saveAnnotationGroups([{ annotationGroup, crudOperation: CrudOperation.save, actionType: null }]);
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

  toShow3DViewer($event: boolean) {
    this.show3DViewer = $event;
  }
}
