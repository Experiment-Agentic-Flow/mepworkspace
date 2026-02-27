import { AfterViewInit, Component, DestroyRef, ElementRef, inject, signal, computed, input, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent, debounceTime } from 'rxjs';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { AngularSplitModule } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';

export const COST_ALLOCATION_CONTAINERS_STORAGE_KEY = 'cost-allocation-containers-user-state';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [TranslocoModule, CostAllocationGridComponent, CostAllocationWbsTabsComponent, AngularSplitModule],
})
export class EstimateCloseoutCostAllocationComponent {
  private readonly localStorageService = inject(LocalStorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly closeoutFacade = inject(CloseoutFacade);
  costAllocations = this.closeoutFacade.costAllocations;

  private readonly DEFAULT_BOTTOM_PANEL_RATIO = 0.5;
  private readonly MIN_GRID_AREA_SIZE = 200;

  defaultBottomPanelSize = input<number>(null);
  private readonly storageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${inject(AuthenticateApi).userId()}`;

  gridItemCount = signal<number>(0);
  selectedItems = signal<number>(0);
  filterCount = signal<number>(0);
  showBottomPanel = computed(() => this.gridItemCount() > 0);
  hasSelection = computed(() => this.selectedItems() > 0);

  bottomPanelSize: number;

  constructor() {
    const savedSize = this.localStorageService.get<number>(this.storageKey);
    this.bottomPanelSize = savedSize ?? this.defaultBottomPanelSize();
  }

  onDragEnd(event: { sizes: number[] }): void {
    this.bottomPanelSize = event.sizes[1];
    this.localStorageService.set(this.storageKey, this.bottomPanelSize);
  }
}
