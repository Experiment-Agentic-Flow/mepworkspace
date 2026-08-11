import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  QueryList,
  Signal,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { BehaviorSubject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';

@Component({
  selector: 'mep-quantity-takeoff-container',
  templateUrl: './quantity-takeoff-container.component.html',
  styleUrls: ['./quantity-takeoff-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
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
  isNewTakeoffInProgress = false;
  selectedEstimateId = null;
  selectedDrawingId = null;
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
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
  isQuantityTakeoffLoading: Signal<boolean>;

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private autocountFacade: AutocountFacade,
    private localStorageService: LocalStorageService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private annotationsApi: AnnotationsApi
  ) {
    this.isQuantityTakeoffLoading = this.quantityTakeoffManagerFacade.isQuantityTakeoffLoading;
    this.quantityTakeoffManagerFacade.show3DView$
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((show3DViewer) => {
        this.show3DView = show3DViewer;
      });
  }

  ngOnInit(): void {
    this.getLatestSplitSize();

    this.stateService.selectedEstimateId$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.stateService.activeDrawingId$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((drawingId) => (this.selectedDrawingId = drawingId));

    this.annotationsApi.reloadAnnotationGroups();

    this.set3DViewerStatus();
  }

  ngOnDestroy(): void {
    this.quantityTakeoffManagerFacade.clearDrawingSelection();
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

  selectedTakeoffIdFromGrid(id: string) {
    this.selectedTakeoffId$.next(id);
  }

  private set3DViewerStatus() {
    this.quantityTakeoffManagerFacade.isDrawingSelected$
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((isDrawingSelected) => {
        this.show3DView = !isDrawingSelected;
      });
  }
}
