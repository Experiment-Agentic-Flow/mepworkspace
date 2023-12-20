import { Component, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ActiveCanvasService, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { QuantitiesAnnotationTypeMapping } from '../../assets/default-data/quantities-annotation-type-mapping';
import { QuantityNames } from '../../assets/default-data/quantity-names';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';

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
  unsubscribe$ = new Subject<void>();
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
  showIframeHider: boolean;

  constructor(
    private autocountFacade: AutocountFacade,
    private canvasManager: CanvasManager,
    private localStorageService: LocalStorageService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private stateService: StateService,
    private toolsProvider: ToolsProvider,
    private quantitiesAnnotationTypeMapping: QuantitiesAnnotationTypeMapping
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
    this.closeAndOpenBottomPanelDuringReviewOnDrawing();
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
        if (this.quantitiesAnnotationTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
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
        if (this.quantitiesAnnotationTypeMapping.lengthTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
          this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedLength,
          });
        } 
      });
  }

  private setTakeoffTool() {
    this.activeQuantityChanged = false;
    const takeoffTool = this.getTakeoffToolFromQuantityAnnotationType(this.activeQuantity.annotationType);

    if (takeoffTool) {
      this.canvasManager.setTakeoffTool(takeoffTool, this.activeQuantityTakeoffId);
    }
   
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

  onDragStart() {
    this.showIframeHider = true;
  };

  onDragEnd(e: { sizes: number[] }) {
    this.showIframeHider = false;
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.endRunCallBack: {
        // Update area annotation quantity takeoff state
        this.updateTakeoffWithAreaAnnotation(e.data);

        // Save committed annotation group to state
        this.quantityTakeoffItemQuantitiesFacade.commitAnnotationGroup(e.data);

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
      if (this.quantitiesAnnotationTypeMapping.areaTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
        this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
          quantityTakeoffId: this.activeQuantityTakeoffId,
          value: annotationGroup.annotations[0].area,
          annotationId: annotationGroup.id,
        });
      }
      else if (this.quantitiesAnnotationTypeMapping.perimeterTypesQuantities.includes(QuantityNames[this.activeQuantity.name])) {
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

  private closeAndOpenBottomPanelDuringReviewOnDrawing() {
    this.autocountFacade.inReviewOnDrawing$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isReviewOnDrawingInProgress) => {
        if (isReviewOnDrawingInProgress) {
          this.collapseBottomPanel();
        } else {
          this.expandBottomPanel();
        }
      });
  }


  toShow3DViewer($event: boolean) {
    this.show3DViewer = $event;
  }
}
