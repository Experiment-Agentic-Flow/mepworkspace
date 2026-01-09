import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { AngularSplitModule } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

interface CostAllocationContainersStorage {
  isContainerVisible: boolean;
  size: number;
}

export const COST_ALLOCATION_CONTAINERS_STORAGE_KEY = 'cost-allocation-containers-user-state';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    CostAllocationGridComponent,
    AngularSplitModule
  ]
})
export class EstimateCloseoutCostAllocationComponent {
  private localStorageService = inject(LocalStorageService);
  private mepAuthenticationApi = inject(AuthenticateApi);

  readonly DEFAULT_GRID_SIZE = 700;
  readonly DEFAULT_BOTTOM_PANEL_SIZE = 350;
  readonly BOTTOM_PANEL_MIN_SIZE = 46;
  readonly MIN_GRID_SIZE = 180;

  isBottomPanelOpen = false;
  isSplitDisabled = false;
  gridSplitSize: number;
  bottomPanelSplitSize: number;

  private splitSizeStorageKey: string;
  bottomContainerConfig: CostAllocationContainersStorage;

  gridItemCount = signal<number>(0);

  showBottomPanel = computed(() => this.gridItemCount() > 0);

  get maxBottomPanelSize(): number {
    return window.innerHeight - this.MIN_GRID_SIZE;
  }

  constructor() {
    this.splitSizeStorageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${this.mepAuthenticationApi.userId()}`;
    this.bottomContainerConfig = this.localStorageService.get(this.splitSizeStorageKey);

    if (!this.bottomContainerConfig) {
      this.bottomContainerConfig = {
        isContainerVisible: true,
        size: this.DEFAULT_BOTTOM_PANEL_SIZE,
      };
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }

    this.initializeSplitSizes();
    window.addEventListener('resize', this.handleWindowResize);
  }

  private initializeSplitSizes(): void {
    const availableHeight = window.innerHeight;
    const bottomPanelSize = this.bottomContainerConfig.isContainerVisible
      ? this.bottomContainerConfig.size
      : this.BOTTOM_PANEL_MIN_SIZE;

    this.gridSplitSize = availableHeight - bottomPanelSize;
    this.bottomPanelSplitSize = bottomPanelSize;
  }

  private handleWindowResize = (): void => {
    const availableHeight = window.innerHeight;
    const maxBottomSize = this.maxBottomPanelSize;

    let bottomPanelSize = this.bottomContainerConfig.isContainerVisible
      ? Math.min(this.bottomContainerConfig.size, maxBottomSize)
      : this.BOTTOM_PANEL_MIN_SIZE;

    if (this.bottomContainerConfig.isContainerVisible && bottomPanelSize < this.bottomContainerConfig.size) {
      this.bottomContainerConfig.size = bottomPanelSize;
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }

    this.gridSplitSize = availableHeight - bottomPanelSize;
    this.bottomPanelSplitSize = bottomPanelSize;
  };

  onDragEnd(e: { sizes: number[] }): void {
    const bottomPanelSize = e.sizes[1];
    const isMinimized = bottomPanelSize === this.BOTTOM_PANEL_MIN_SIZE;
    this.bottomContainerConfig.isContainerVisible = !isMinimized;

    if (!isMinimized) {
      const maxAllowedBottomPanelSize = this.maxBottomPanelSize;
      this.bottomContainerConfig.size = Math.min(bottomPanelSize, maxAllowedBottomPanelSize);
    }

    this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleWindowResize);
  }
}
