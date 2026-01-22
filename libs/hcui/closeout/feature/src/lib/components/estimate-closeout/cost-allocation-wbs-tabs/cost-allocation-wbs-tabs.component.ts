import { Component, OnInit, AfterViewInit, ViewChild, signal, inject, effect, CUSTOM_ELEMENTS_SCHEMA, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule
} from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { DxToolbarModule } from 'devextreme-angular/ui/toolbar';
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

@Component({
  selector: 'mep-cost-allocation-wbs-tabs',
  templateUrl: './cost-allocation-wbs-tabs.component.html',
  styleUrls: ['./cost-allocation-wbs-tabs.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    DxToolbarModule,
    SharedUserInterfaceMepGridModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    CostAllocationWbsGridConfig,
    CostAllocationWbsGridColumnDefinition
  ],
})
export class CostAllocationWbsTabsComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(HcuiEstimatesApi);
  private readonly wbsApi = inject(HcuiWbsApi);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly gridConfig = inject(CostAllocationWbsGridConfig);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';

  tabs = signal<WbsTab[]>([]);
  activeTabId = signal<string | null>(null);
  breakdownItems = signal<BreakdownItem[]>([]);
  selectedItemKeys = signal<string[]>([]);
  currencySymbol = signal<string>('$');
  gridOptions!: MEPGridOptions;

  constructor() {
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

  onTabClick(tabId: string): void {
    const updatedTabs = this.tabs().map(tab => ({
      ...tab,
      active: tab.id === tabId
    }));

    this.tabs.set(updatedTabs);
    this.activeTabId.set(tabId);
    this.loadBreakdownItems();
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
    const activeTab = this.activeTabId();
    if (!activeTab) {
      this.breakdownItems.set([]);
      return;
    }

    // Get the active WBS tree to find its ID
    const activeTree = this.estimatesApi.estimateWbsTreeList()
      ?.find(tree => this.getWbsDataFieldName(tree.name) === activeTab);

    if (!activeTree) {
      this.breakdownItems.set([]);
      return;
    }

    // Get all WBS nodes/tags from the API
    const allNodes = this.wbsApi.wbsNodesList();

    // Filter nodes for the active tree and map to BreakdownItem
    let items: BreakdownItem[] = allNodes
      .filter(node => node.treeId === activeTree.id)
      .map(node => ({
        id: node.id,
        breakdown: node.nodeName,
        percentage: null,
        amount: null,
        containsTakeoffs: false // TODO: Determine if node contains takeoffs from actual data
      }));

    // Sort items alphabetically by breakdown field (nodeName)
    items = items.sort((a, b) => a.breakdown.localeCompare(b.breakdown));

    this.breakdownItems.set(items);

    // Refresh grid options with new data
    if (this.gridOptions) {
      this.gridOptions = this.gridConfig.getGridOptions(
        items,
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
