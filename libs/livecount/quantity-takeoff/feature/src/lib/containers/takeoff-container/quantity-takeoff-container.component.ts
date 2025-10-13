import { Component, effect, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { QuantitiesUnitTypeMapping } from '../../assets/default-data/quantities-unit-type-mapping';
import { QuantityNames } from '../../assets/default-data/quantity-names';

@Component({
  selector: 'mep-quantity-takeoff-container',
  templateUrl: './quantity-takeoff-container.component.html',
  styleUrls: ['./quantity-takeoff-container.component.scss'],
  standalone: false,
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
  selectedTakeoffId$: BehaviorSubject<string> = new BehaviorSubject(undefined);
  showIframeHider: boolean;
  showBottomPanel$ = this.autocountFacade.activeContextRequiresCanvas$.pipe(
    map((autocountContextRequiresCanvas) => {
      return !autocountContextRequiresCanvas;
    })
  );
  newGridHeight: number;
  show3DView: boolean;
  isSpinnerVisible$: Observable<boolean> = of(false);

  constructor(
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

    this.quantityTakeoffManagerFacade.show3DView$.pipe(distinctUntilChanged()).subscribe((show3DViewer) => {
      this.show3DView = show3DViewer;
    });

    // effect(() => {
    //   const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();
    //   if (
    //     qty?.countedCount &&
    //     this.activeQuantity &&
    //     this.quantitiesUnitTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])
    //   ) {
    //     this.quantityTakeoffFacade.updateTakeoffQuantity(this.activeQuantity.name, {
    //       quantityTakeoffId: this.activeQuantityTakeoffId,
    //       value: qty.countedCount,
    //     });
    //   }
    // });
    // this.isSpinnerVisible$ = this.quantityTakeoffManagerFacade.isModelDataLoading$;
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
    this.resetOnTakeoffFinished();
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


  private setTakeoffTool() {
    const annotationGroupType = this.getAnnotationGroupTypeFromQuantityAnnotationType(
      this.activeQuantity.annotationType
    );

    this.sharedGraphicalTakeoffApi.startTakeoff({
      takeoffId: this.activeQuantityTakeoffId,
      itemDescription: undefined,
      annotationGroupType,
      isLinkToEstimatingStep: false,
      canDraw: true,
      presentation: 'primary',
    });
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
      this.bottomPanelSplitSize = 70;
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
      this.show3DView = !isDrawingSelected;
    });
  }
}
