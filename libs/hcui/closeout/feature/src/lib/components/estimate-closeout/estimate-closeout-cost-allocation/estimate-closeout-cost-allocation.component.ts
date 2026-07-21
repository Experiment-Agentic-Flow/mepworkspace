import {
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  computed,
  input,
  ViewChild,
  afterNextRender,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime } from 'rxjs';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstimateCloseoutCostAllocationComponent {
  private readonly localStorageService = inject(LocalStorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly closeoutFacade = inject(CloseoutFacade);
  private readonly cdr = inject(ChangeDetectorRef);
  costAllocations = this.closeoutFacade.costAllocations;
  takeoffTagIds = this.closeoutFacade.takeoffTagIds;

  // Percent-based split: immune to browser zoom because ratios are container-relative.
  private readonly DEFAULT_BOTTOM_PANEL_PERCENT = 50;
  private readonly MIN_GRID_AREA_SIZE = 200; // px — used only to cap maxBottomPanelPercent

  defaultBottomPanelSize = input<number | null>(null);
  private readonly storageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${inject(AuthenticateApi).userId()}`;

  @ViewChild('splitContainer', { read: ElementRef }) splitContainerRef!: ElementRef;
  @ViewChild(CostAllocationGridComponent) costAllocationGrid!: CostAllocationGridComponent;

  gridItemCount = signal<number>(0);
  selectedCostAllocations = signal<CostAllocation[]>([]);
  showBottomPanel = computed(() => this.gridItemCount() > 0);
  hasSelection = computed(() => this.selectedCostAllocations().length > 0);

  bottomPanelPercent: number;
  gridAreaPercent: number;
  maxBottomPanelPercent = 80; // default; refined after first render

  private get containerHeight(): number {
    return this.splitContainerRef?.nativeElement?.offsetHeight || window.innerHeight;
  }

  private static readonly RESIZE_DEBOUNCE_MS = 150;
  private readonly resizeSubject = new Subject<void>();

  constructor() {
    const savedValue = this.localStorageService.get<number>(this.storageKey);
    // Saved values > 100 are legacy pixel values from the old unit="pixel" storage — ignore them.
    const isLegacyPixelValue = savedValue !== null && savedValue !== undefined && savedValue > 100;
    this.bottomPanelPercent =
      !isLegacyPixelValue && savedValue !== null && savedValue !== undefined
        ? savedValue
        : this.DEFAULT_BOTTOM_PANEL_PERCENT;
    this.gridAreaPercent = 100 - this.bottomPanelPercent;

    this.resizeSubject
      .pipe(
        debounceTime(EstimateCloseoutCostAllocationComponent.RESIZE_DEBOUNCE_MS),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.applyLatestSplitSize();
        this.cdr.detectChanges();
        this.refreshGrid();
      });

    afterNextRender(() => {
      this.applyLatestSplitSize();
      this.cdr.detectChanges();

      const resizeObserver = new ResizeObserver(() => this.resizeSubject.next());
      resizeObserver.observe(this.splitContainerRef.nativeElement);
      this.destroyRef.onDestroy(() => resizeObserver.disconnect());
    });
  }

  onDragEnd(event: IOutputData): void {
    this.bottomPanelPercent = event.sizes[1] as number;
    this.gridAreaPercent = event.sizes[0] as number;
    this.localStorageService.set(this.storageKey, this.bottomPanelPercent);
    this.refreshGrid();
  }

  private applyLatestSplitSize(): void {
    const availableHeight = this.containerHeight;
    if (!availableHeight) return;

    // Recalculate the max bottom panel size (as %) to enforce MIN_GRID_AREA_SIZE constraint.
    this.maxBottomPanelPercent = Math.floor(((availableHeight - this.MIN_GRID_AREA_SIZE) / availableHeight) * 100);

    // Clamp the saved percent if the container is now too small.
    if (this.bottomPanelPercent > this.maxBottomPanelPercent) {
      this.bottomPanelPercent = this.maxBottomPanelPercent;
      this.gridAreaPercent = 100 - this.bottomPanelPercent;
      this.localStorageService.set(this.storageKey, this.bottomPanelPercent);
    }
  }

  private refreshGrid(): void {
    setTimeout(() => {
      this.costAllocationGrid?.refreshGridDimensions();
    });
  }
}
