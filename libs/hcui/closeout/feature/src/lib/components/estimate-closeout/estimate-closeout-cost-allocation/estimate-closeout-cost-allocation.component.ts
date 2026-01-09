import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { AngularSplitModule } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { map } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';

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

  // Pixel values for split panel sizes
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
  isBottomPanelVisible = signal<boolean | undefined>(undefined);

  // Observable for showing/hiding bottom panel
  showBottomPanel$ = new BehaviorSubject<boolean>(true).pipe(
    map((value) => value)
  );

  get maxBottomPanelSize(): number {
    // Maximum size is window height minus minimum grid size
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

    // Initialize split sizes
    this.initializeSplitSizes();

    // Handle window resize to adjust the split sizes
    window.addEventListener('resize', this.handleWindowResize.bind(this));
  }

  private initializeSplitSizes(): void {
    const availableHeight = window.innerHeight;
    const bottomPanelSize = this.bottomContainerConfig.isContainerVisible
      ? this.bottomContainerConfig.size
      : this.BOTTOM_PANEL_MIN_SIZE;

    // Calculate grid size as available height minus bottom panel size
    this.gridSplitSize = availableHeight - bottomPanelSize;
    this.bottomPanelSplitSize = bottomPanelSize;
  }

  private handleWindowResize(): void {
    const availableHeight = window.innerHeight;
    const maxBottomSize = this.maxBottomPanelSize;

    // Get the current bottom panel size, ensuring it doesn't exceed the new max size
    let bottomPanelSize = this.bottomContainerConfig.isContainerVisible
      ? Math.min(this.bottomContainerConfig.size, maxBottomSize)
      : this.BOTTOM_PANEL_MIN_SIZE;

    // If the saved size is now invalid due to window resize, update the stored config
    if (this.bottomContainerConfig.isContainerVisible && bottomPanelSize < this.bottomContainerConfig.size) {
      this.bottomContainerConfig.size = bottomPanelSize;
      this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    }

    // Calculate grid size as available height minus bottom panel size
    this.gridSplitSize = availableHeight - bottomPanelSize;
    this.bottomPanelSplitSize = bottomPanelSize;
  }

  onDragEnd(e: { sizes: number[] }): void {
    const bottomPanelSize = e.sizes[1];
    const isMinimized = bottomPanelSize === this.BOTTOM_PANEL_MIN_SIZE;
    this.bottomContainerConfig.isContainerVisible = !isMinimized;

    if (!isMinimized) {
// Make sure we respect the minimum grid size constraint
      const maxAllowedBottomPanelSize = this.maxBottomPanelSize;
      this.bottomContainerConfig.size = Math.min(bottomPanelSize, maxAllowedBottomPanelSize);
    }

    this.localStorageService.set(this.splitSizeStorageKey, this.bottomContainerConfig);
    this.isBottomPanelVisible.set(this.bottomContainerConfig.isContainerVisible);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleWindowResize.bind(this));
  }
}
