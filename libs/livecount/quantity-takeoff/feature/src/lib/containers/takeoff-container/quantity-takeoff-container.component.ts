import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { CrudOperation, LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ColumnNames } from '../../assets/default-data/grid-column-names';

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
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  private activeQuantityTakeoffId: string;
  isAnnotationTypeChanged: boolean;
  estimateLineItemId = null;
  activeQuantityChanged = false;
  quantitiesResolvedWithAnnotation = false;
  show3DViewer = false;
  selectedTakeoffId$: BehaviorSubject<string> = new BehaviorSubject(undefined);

  constructor(
    private canvasManager: CanvasManager,
    private localStorageService: LocalStorageService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private stateService: StateService,
    private toolsProvider: ToolsProvider
  ) {}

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
    this.resetOnQuantityCleared();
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
        this.canvasManager.cancelRun(true);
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
        this.activeQuantityChanged = true;
        this.activeQuantity = activeQuantity;
        this.activeQuantityTakeoffId = Guid.create().toString();
        
        this.setTakeoffTool(takeoff.itemDescription);
      });
  }

  private resetOnTakeoffFinished() {
    this.quantityTakeoffFacade.quantityTakeoffCancelled$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (this.quantitiesResolvedWithAnnotation) {
        this.deleteCancelledTakeoffItemAnnotations();
      }
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);
      this.estimateLineItemId = undefined;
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

  private resetOnQuantityCleared(){
    this.quantityTakeoffItemQuantitiesFacade.quantityValueCleared$
    .pipe(
      filter((quantity) => !!quantity),
      withLatestFrom(this.quantityTakeoffFacade.quantityTakeoffItem$),
      takeUntil(this.unsubscribe$)
    )
    .subscribe(([quantity, takeoff]) => {
      if(this.activeQuantity.name === quantity.quantityName){
        this.activeQuantityTakeoffId = Guid.create().toString();
        this.setTakeoffTool(takeoff.itemDescription);
      }
    });
  }

  private deleteCancelledTakeoffItemAnnotations() {
    this.quantityTakeoffItemQuantitiesFacade.takeoffItemQuantitiesDetails$
      .pipe(take(1))
      .subscribe((takeoffQuantities) => {
        const quantitiesWithAnnotation = Object.values(takeoffQuantities).filter(
          (value) => value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
        );
        if (quantitiesWithAnnotation) {
          const quantityTakeoffId = quantitiesWithAnnotation.map((quantity) => quantity.quantityTakeoffId);
          this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffId);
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
        if (this.activeQuantity.name === ColumnNames.count) {
          this.quantityTakeoffFacade.updateTakeoffQuantitiesInfo(ColumnNames.count, {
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
        if (this.activeQuantity.name === ColumnNames.width || this.activeQuantity.name === ColumnNames.height) {
          this.quantityTakeoffFacade.updateTakeoffQuantitiesInfo(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedLength,
          });
        } 
        // else if (this.activeQuantity.name === ColumnNames.height) {
        //   this.quantityTakeoffFacade.updateTakeoffQuantitiesInfo(ColumnNames.height, {
        //     quantityTakeoffId: this.activeQuantityTakeoffId,
        //     value: qty.countedLength,
        //   });
        // }
      });
  }

  private setTakeoffTool(itemDescription: string) {
    this.activeQuantityChanged = false;

    const takeoffTool = this.getTakeoffToolFromQuantityAnnotationType(this.activeQuantity.annotationType);
    takeoffTool.tool.itemDescription = itemDescription;

    this.canvasManager.setTakeoffTool(takeoffTool, this.activeQuantityTakeoffId);
  }

  private getTakeoffToolFromQuantityAnnotationType(annotationType: QuantityAnnotationType) {
    switch (annotationType) {
      case 'count': {
        return this.toolsProvider.manualCountTakeoffAnnotation;
      }
      case 'length': {
        return this.toolsProvider.lengthTakeoffAnnotation;
      }
      case 'area': {
        return this.toolsProvider.areaTakeoffAnnotation;
      }
    }
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        // Update area annotation quantity takeoff state
        this.updateTakeoffWithAreaAnnotation(e.data);

        // Save annotation group
        this.saveAnnotationGroup(e.data);

        this.quantitiesResolvedWithAnnotation = true;
        this.quantityTakeoffFacade.quantityResolved(this.activeQuantity.name);
        break;
      }
      case CANVAS_CALLBACK_NAME.cancelRunCallBack: {
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledFromCanvas =
          e.data.isExternal === false || (e.data.isExternal === undefined && !!e.data.groupId);
        const runResetFromQuantityTakeoff = e.data.isExternal === true && !!e.data.groupId;

        if (runResetFromQuantityTakeoff) {
          this.quantityTakeoffItemQuantitiesFacade.resetQuantityValueByAnnotationId(e.data.groupId);
        }

        if (runCancelledFromCanvas) {
          if (this.isNewTakeoffInProgress && !this.activeQuantityChanged) {
            this.quantityTakeoffFacade.cancelQuantityTakeoff();
          }
        }
        this.activeQuantityChanged = false;
        break;
      }
    }
  }

  updateTakeoffWithAreaAnnotation(annotationGroup: LegacyAnnotationGroup) {
    if (this.activeQuantity.annotationType === 'area') {
      if (this.activeQuantity.name === ColumnNames.perimeter || this.activeQuantity.name === ColumnNames.elementSurfaceArea) {
        this.quantityTakeoffFacade.updateTakeoffQuantitiesInfo(this.activeQuantity.name, {
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].length,
          annotationId: annotationGroup.id,
        });
      } 
      // else if (this.activeQuantity.name === ColumnNames.elementSurfaceArea) {
      //   this.quantityTakeoffFacade.updateTakeoffQuantitiesInfo(ColumnNames.elementSurfaceArea, {
      //     quantityTakeoffId: this.activeQuantityTakeoffId,
      //     value: annotationGroup.annotations[0].area,
      //     annotationId: annotationGroup.id,
      //   });
      // }
    }
  }

  private saveAnnotationGroup(annotationGroup: LegacyAnnotationGroup) {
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
