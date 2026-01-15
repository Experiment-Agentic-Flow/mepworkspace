import { Component, OnInit, AfterViewInit, ViewChild, signal, computed, inject, effect, CUSTOM_ELEMENTS_SCHEMA, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule
} from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CostAllocationWbsGridConfig } from './configuration/cost-allocation-wbs-grid-config';
import { CostAllocationWbsGridColumnDefinition } from './configuration/cost-allocation-wbs-grid-column-definition';
import { BreakdownItem } from './models/breakdown-item.model';

interface WbsTab {
  id: string;
  labelKey: string;
  active: boolean;
}

interface TabChangeEvent extends CustomEvent {
  detail: string;
}

/**
 * Cost Allocation WBS Tabs Component
 *
 * Displays Work Breakdown Structure (WBS) tabs with a data grid for allocating costs.
 *
 * Features:
 * - Tab navigation for different WBS structures (Area, Phase, System)
 * - Multi-select grid with breakdown items
 * - Editable percentage and amount columns
 * - Read-only "Contains Takeoffs" indicator with checkmark symbol
 * - Currency support ($ for NA, £ for UK)
 * - Persistent tab selection via localStorage
 */

@Component({
  selector: 'mep-cost-allocation-wbs-tabs',
  templateUrl: './cost-allocation-wbs-tabs.component.html',
  styleUrls: ['./cost-allocation-wbs-tabs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepGridModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    CostAllocationWbsGridConfig,
    CostAllocationWbsGridColumnDefinition
  ]
})
export class CostAllocationWbsTabsComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(HcuiEstimatesApi);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly gridConfig = inject(CostAllocationWbsGridConfig);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';

  tabs = signal<WbsTab[]>([]);
  activeTabId = signal<string | null>(null);
  breakdownItems = signal<BreakdownItem[]>([]);
  selectedItemKeys = signal<string[]>([]);
  currencySymbol = signal<string>('$');
  gridOptions!: MEPGridOptions;

  translatedTabs = computed(() => {
    const currentTabs = this.tabs();
    return currentTabs.map(tab => ({
      ...tab,
      label: this.translocoService.translate(tab.labelKey)
    }));
  });

  constructor() {
    defineCustomElements(window);
    this.setupSubscriptions();

    effect(() => {
      const activeId = this.activeTabId();
      if (activeId) {
        this.localStorageService.set(this.ACTIVE_TAB_STORAGE_KEY, activeId);
      }
    });
  }

  private setupSubscriptions(): void {
    this.estimatesApi.currencySymbol$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((symbol) => {
        this.currencySymbol.set(symbol);
      });
  }

  ngOnInit(): void {
    this.loadTabs();
    this.loadBreakdownItems();
    this.initializeGridOptions();
  }

  ngAfterViewInit(): void {
    // Grid initialization logic if needed
  }

  private initializeGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.breakdownItems(),
      this.currencySymbol,
      () => this.calculateToBeDistributed()
    );
  }

  private calculateToBeDistributed(): number {
    // Mock calculation - will be replaced with actual logic
    return 2000;
  }

  private loadTabs(): void {
    const tabsList = this.getTabsFromEstimateWbs();

    tabsList.sort((a, b) => {
      const labelA = this.translocoService.translate(a.labelKey);
      const labelB = this.translocoService.translate(b.labelKey);
      return labelA.localeCompare(labelB);
    });

    const savedActiveTabId = this.localStorageService.get<string>(this.ACTIVE_TAB_STORAGE_KEY);
    const activeTabId = savedActiveTabId && tabsList.find(t => t.id === savedActiveTabId)
      ? savedActiveTabId
      : tabsList[0]?.id;

    tabsList.forEach(tab => {
      tab.active = tab.id === activeTabId;
    });

    this.tabs.set(tabsList);
    this.activeTabId.set(activeTabId);
  }

  private getTabsFromEstimateWbs(): WbsTab[] {
    const estimateWbsTrees = this.estimatesApi.estimateWbsTreeList() || [];

    return estimateWbsTrees.map((tree) => ({
      id: this.getWbsDataFieldName(tree.name),
      labelKey: this.getTranslationKey(tree.name),
      active: false
    }));
  }

  private getTranslationKey(wbsTreeName: string): string {
    return 'workBreakdownStructure.treeNames.' + wbsTreeName;
  }

  private getWbsDataFieldName(defaultTreeName: string): string {
    const fieldNameMap: Record<string, string> = {
      'Work Breakdown': 'workBreakdown1'
    };

    return fieldNameMap[defaultTreeName]
      ?? defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  onTabChange(event: TabChangeEvent): void {
    const newActiveTabId = event.detail;

    const updatedTabs = this.tabs().map(tab => ({
      ...tab,
      active: tab.id === newActiveTabId
    }));

    this.tabs.set(updatedTabs);
    this.activeTabId.set(newActiveTabId);
    this.loadBreakdownItems();
  }

  private loadBreakdownItems(): void {
    // TODO: Replace with actual API call to fetch breakdown items for the active WBS tab
    // For now, using mock data
    const mockItems: BreakdownItem[] = [
      { id: '1', breakdown: 'Area 1', percentage: null, amount: null, containsTakeoffs: true },
      { id: '2', breakdown: 'Area 2', percentage: null, amount: null, containsTakeoffs: true },
      { id: '3', breakdown: 'Area 3', percentage: null, amount: null, containsTakeoffs: false }
    ];
    this.breakdownItems.set(mockItems);

    // Refresh grid options with new data
    if (this.gridOptions) {
      this.gridOptions = this.gridConfig.getGridOptions(
        mockItems,
        this.currencySymbol,
        () => this.calculateToBeDistributed()
      );
    }
  }

  onSelectionChanged(event: any): void {
    const keys = event.selectedRowKeys || [];
    this.selectedItemKeys.set(keys);
  }
}
