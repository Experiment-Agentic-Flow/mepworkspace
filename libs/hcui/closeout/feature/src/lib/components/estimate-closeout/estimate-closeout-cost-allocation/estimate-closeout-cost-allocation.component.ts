import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { AngularSplitModule } from 'angular-split';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

export const COST_ALLOCATION_CONTAINERS_STORAGE_KEY = 'cost-allocation-containers-user-state';

@Component({
  selector: 'mep-estimate-closeout-cost-allocation',
  templateUrl: './estimate-closeout-cost-allocation.component.html',
  styleUrls: ['./estimate-closeout-cost-allocation.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, CostAllocationGridComponent, AngularSplitModule],
})
export class EstimateCloseoutCostAllocationComponent {
  private localStorageService = inject(LocalStorageService);

  private readonly DEFAULT_BOTTOM_PANEL_SIZE = 30;
  private readonly storageKey = `${COST_ALLOCATION_CONTAINERS_STORAGE_KEY}-${inject(AuthenticateApi).userId()}`;

  totalItems = signal<number>(0);
  selectedItems = signal<number>(0);
  hasItems = computed(() => this.totalItems() > 0);
  hasSelection = computed(() => this.selectedItems() > 0);

  bottomPanelSize: number;

  constructor() {
    const savedSize = this.localStorageService.get<number>(this.storageKey);
    this.bottomPanelSize = savedSize ?? this.DEFAULT_BOTTOM_PANEL_SIZE;
  }

  onDragEnd(event: { sizes: number[] }): void {
    this.bottomPanelSize = event.sizes[1];
    this.localStorageService.set(this.storageKey, this.bottomPanelSize);
  }
}
