import { Component, ElementRef, inject, OnDestroy, signal, computed, input, ViewChild } from '@angular/core';

import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { AngularSplitModule, IOutputData } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

export const COST_ALLOCATION_CONTAINERS_STORAGE_KEY = 'cost-allocation-containers-user-state';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [TranslocoModule, CostAllocationGridComponent, CostAllocationWbsTabsComponent, AngularSplitModule],
})
export class EstimateCloseoutCostAllocationComponent implements OnDestroy {
  private readonly localStorageService = inject(LocalStorageService);

  readonly DEFAULT_BOTTOM_PANEL_RATIO = 0.5;
  readonly MIN_GRID_AREA_SIZE = 200;
  readonly MIN_BOTTOM_PANEL_SIZE = 0.1;

  defaultBottomPanelSize = input<number>(null);
  private readonly storageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${inject(AuthenticateApi).userId()}`;

  @ViewChild('splitContainer', { read: ElementRef }) splitContainerRef: ElementRef;
  @ViewChild(CostAllocationGridComponent) costAllocationGrid: CostAllocationGridComponent;

  gridItemCount = signal<number>(0);
  selectedItems = signal<number>(0);
  filterCount = signal<number>(0);
  showBottomPanel = computed(() => this.gridItemCount() > 0);
  hasSelection = computed(() => this.selectedItems() > 0);

  bottomPanelSize: number;
  gridAreaSize: number;

  get maxBottomPanelSize(): number {
    return this.containerHeight - this.MIN_GRID_AREA_SIZE;
  }

  private get containerHeight(): number {
    return this.splitContainerRef?.nativeElement?.offsetHeight || window.innerHeight;
  }

  private readonly handleWindowResize = this.onWindowResize.bind(this);

  constructor() {
    const savedSize = this.localStorageService.get<number>(this.storageKey);
    this.bottomPanelSize = savedSize ?? this.defaultBottomPanelSize() ?? Math.floor(window.innerHeight * this.DEFAULT_BOTTOM_PANEL_RATIO);

    this.applyLatestSplitSize();

    window.addEventListener('resize', this.handleWindowResize);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleWindowResize);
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
    if (bottomPanelSize > maxBottomSize) {
      bottomPanelSize = maxBottomSize;
      this.localStorageService.set(this.storageKey, bottomPanelSize);
    }

    this.gridAreaSize = availableHeight - bottomPanelSize;
    this.bottomPanelSize = bottomPanelSize;
  }

  private onWindowResize(): void {
    this.applyLatestSplitSize();
    this.refreshGrid();
  }

  private refreshGrid(): void {
    setTimeout(() => {
      this.costAllocationGrid?.refreshGridDimensions();
    });
  }
}
