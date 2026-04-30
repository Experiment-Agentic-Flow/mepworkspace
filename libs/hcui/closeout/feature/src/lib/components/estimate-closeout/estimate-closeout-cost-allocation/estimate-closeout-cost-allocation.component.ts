import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  computed,
  input,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, debounceTime } from 'rxjs';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { AngularSplitModule, IOutputData } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { CostAllocation } from '@hcworkspace/hcui/closeout/model';

export const COST_ALLOCATION_CONTAINERS_STORAGE_KEY = 'cost-allocation-containers-user-state';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [TranslocoModule, CostAllocationGridComponent, CostAllocationWbsTabsComponent, AngularSplitModule],
})
export class EstimateCloseoutCostAllocationComponent implements AfterViewInit {
  private readonly localStorageService = inject(LocalStorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly closeoutFacade = inject(CloseoutFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  costAllocations = this.closeoutFacade.costAllocations;
  takeoffTagIds = this.closeoutFacade.takeoffTagIds;

  private readonly DEFAULT_BOTTOM_PANEL_RATIO = 0.5;
  private readonly MIN_GRID_AREA_SIZE = 200;

  defaultBottomPanelSize = input<number | null>(null);
  private readonly storageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${inject(AuthenticateApi).userId()}`;

  @ViewChild('splitContainer', { read: ElementRef }) splitContainerRef!: ElementRef;
  @ViewChild(CostAllocationGridComponent) costAllocationGrid!: CostAllocationGridComponent;

  gridItemCount = signal<number>(0);
  selectedCostAllocations = signal<CostAllocation[]>([]);
  showBottomPanel = computed(() => this.gridItemCount() > 0);
  hasSelection = computed(() => this.selectedCostAllocations().length > 0);

  bottomPanelSize: number;
  gridAreaSize: number;
  maxBottomPanelSize: number;

  private get containerHeight(): number {
    return this.splitContainerRef?.nativeElement?.offsetHeight || window.innerHeight;
  }

  private static readonly RESIZE_DEBOUNCE_MS = 150;

  constructor() {
    const savedSize = this.localStorageService.get<number>(this.storageKey);
    this.bottomPanelSize =
      savedSize ?? this.defaultBottomPanelSize() ?? Math.floor(window.innerHeight * this.DEFAULT_BOTTOM_PANEL_RATIO);
    this.maxBottomPanelSize = window.innerHeight - this.MIN_GRID_AREA_SIZE;
    this.gridAreaSize = window.innerHeight - this.bottomPanelSize;

    fromEvent(window, 'resize')
      .pipe(
        debounceTime(EstimateCloseoutCostAllocationComponent.RESIZE_DEBOUNCE_MS),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.applyLatestSplitSize();
        this.refreshGrid();
      });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.applyLatestSplitSize();
      this.cdr.detectChanges();
    });
  }

  onDragEnd(event: IOutputData): void {
    const newBottomSize = Math.min(event.sizes[1] as number, this.maxBottomPanelSize);
    this.bottomPanelSize = newBottomSize;
    this.gridAreaSize = event.sizes[0] as number;
    this.localStorageService.set(this.storageKey, this.bottomPanelSize);
    this.refreshGrid();
  }

  private applyLatestSplitSize(): void {
    const availableHeight = this.containerHeight;

    let bottomPanelSize = this.bottomPanelSize ?? Math.floor(availableHeight * this.DEFAULT_BOTTOM_PANEL_RATIO);

    const maxBottomSize = availableHeight - this.MIN_GRID_AREA_SIZE;
    this.maxBottomPanelSize = maxBottomSize;
    if (bottomPanelSize > maxBottomSize) {
      bottomPanelSize = maxBottomSize;
      this.localStorageService.set(this.storageKey, bottomPanelSize);
    }

    this.gridAreaSize = availableHeight - bottomPanelSize;
    this.bottomPanelSize = bottomPanelSize;
  }

  private refreshGrid(): void {
    setTimeout(() => {
      this.costAllocationGrid?.refreshGridDimensions();
    });
  }
}
