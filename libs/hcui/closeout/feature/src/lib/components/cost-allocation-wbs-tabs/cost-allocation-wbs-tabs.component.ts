import {
  Component,
  OnInit,
  ViewChild,
  signal,
  inject,
  effect,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { take, filter } from 'rxjs';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { DxToolbarModule } from 'devextreme-angular/ui/toolbar';
import { CostAllocationWbsGridConfig } from './configuration/cost-allocation-wbs-grid-config';
import { CostAllocationWbsGridColumnDefinition } from './configuration/cost-allocation-wbs-grid-column-definition';
import { BreakdownItem } from '@hcworkspace/hcui/closeout/model';
import { CreateWbsTagComponent } from '@hcworkspace/hcui/wbs/feature';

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
  imports: [TranslocoModule, DxToolbarModule, SharedUserInterfaceMepGridModule, CreateWbsTagComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [CostAllocationWbsGridConfig, CostAllocationWbsGridColumnDefinition],
})
export class CostAllocationWbsTabsComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  selectedCostsCount = input<number>(0);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly estimatesApi = inject(HcuiEstimatesApi);
  private readonly wbsApi = inject(HcuiWbsApi);
  private readonly estimateLineItemService = inject(EstimateLineItemService);
  private readonly estimatesFacade = inject(EstimatesFacade);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly gridConfig = inject(CostAllocationWbsGridConfig);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';

  tabs = signal<WbsTab[]>([]);
  activeTabId = signal<string | null>(null);
  breakdownItems = signal<BreakdownItem[]>([]);
  selectedItemKeys = signal<string[]>([]);
  currencySymbol = signal<string>('$');
  gridOptions!: MEPGridOptions;
  isCreateWbsPopupVisible = signal(false);

  constructor() {
    this.estimatesApi.currencySymbol$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((symbol) => this.currencySymbol.set(symbol));

    effect(() => {
      const activeId = this.activeTabId();
      if (activeId) {
        this.localStorageService.set(this.ACTIVE_TAB_STORAGE_KEY, activeId);
      }
    });

    effect(() => {
      const shouldShowAmountColumn = this.selectedCostsCount() <= 1;

      setTimeout(() => {
        if (this.mepGrid?.dxGrid?.instance) {
          const instance = this.mepGrid.dxGrid.instance;
          if (typeof instance.columnOption === 'function') {
            instance.columnOption('amount', 'visible', shouldShowAmountColumn);
          }
        }
      }, 0);
    });

    this.wbsApi.createNodeSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.loadBreakdownItems();
    });
  }

  onTabClick(tabId: string): void {
    this.tabs.set(this.tabs().map((tab) => ({ ...tab, active: tab.id === tabId })));
    this.activeTabId.set(tabId);
    this.loadBreakdownItems();
  }

  ngOnInit(): void {
    this.loadTabs();
    this.initializeDataSource();
    this.initializeGridOptions();
    this.loadWbsNodesAndRefresh();
  }

  private loadWbsNodesAndRefresh(): void {
    const currentTrees = this.estimatesApi.estimateWbsTreeList();
    const forestId = this.wbsApi.customerForestId();

    if (currentTrees && currentTrees.length > 0 && forestId) {
      const treesInformation = currentTrees.map((tree) => ({
        forestId: forestId,
        treeId: tree.id,
        deletedNodes: true,
      }));

      this.wbsApi.loadNodes(treesInformation);

      this.wbsApi.nodesLoaded$
        .pipe(
          filter((loaded) => loaded === true),
          take(1),
          takeUntilDestroyed(this.destroyRef)
        )
        .subscribe(() => {
          this.loadTabs();
          this.loadBreakdownItems();
        });
    } else {
      this.loadBreakdownItems();
    }
  }

  private initializeDataSource(): void {
    this.estimatesFacade.selectedEstimate$
      .pipe(
        filter((estimate) => !!estimate?.id),
        take(1)
      )
      .subscribe((selectedEstimate) => {
        const dataSource = this.estimateLineItemService.getDataSourceConfiguration(null as any, {
          filterOptions: {
            estimateId: selectedEstimate.id,
          },
          distinctBy: undefined,
        });

        dataSource.load().then(() => {
          this.loadBreakdownItems();
        });
      });
  }

  private initializeGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.breakdownItems(),
      this.currencySymbol,
      () => this.calculateToBeDistributed(),
      () => this.onCreateNewTagClick()
    );
  }

  private calculateToBeDistributed(): number {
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
    const activeTabId =
      savedActiveTabId && tabsList.find((t) => t.id === savedActiveTabId) ? savedActiveTabId : tabsList[0]?.id;

    tabsList.forEach((tab) => {
      tab.active = tab.id === activeTabId;
    });

    this.tabs.set(tabsList);
    this.activeTabId.set(activeTabId);
  }

  private getTabsFromEstimateWbs(): WbsTab[] {
    return (this.estimatesApi.estimateWbsTreeList() || []).map((tree) => ({
      id: this.getWbsDataFieldName(tree.name),
      labelKey: this.getTranslationKey(tree.name),
      active: false,
    }));
  }

  private getTranslationKey(wbsTreeName: string): string {
    return 'workBreakdownStructure.treeNames.' + wbsTreeName;
  }

  private getWbsDataFieldName(defaultTreeName: string): string {
    const fieldNameMap: Record<string, string> = {
      'Work Breakdown': 'workBreakdown1',
    };

    return fieldNameMap[defaultTreeName] ?? defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  onTabChange(event: TabChangeEvent): void {
    this.tabs.set(this.tabs().map((tab) => ({ ...tab, active: tab.id === event.detail })));
    this.activeTabId.set(event.detail);
    this.loadBreakdownItems();
  }

  private loadBreakdownItems(): void {
    const activeTab = this.activeTabId();
    if (!activeTab) {
      this.breakdownItems.set([]);
      return;
    }

    const activeTree = this.estimatesApi
      .estimateWbsTreeList()
      ?.find((tree) => this.getWbsDataFieldName(tree.name) === activeTab);

    if (!activeTree) {
      this.breakdownItems.set([]);
      return;
    }

    const allNodes = this.wbsApi.wbsNodesList();

    const auditTrailItems = this.estimateLineItemService.auditTrailDataSource?.items?.() || [];

    const items: BreakdownItem[] = allNodes
      .filter((node) => node.treeId === activeTree.id)
      .map((node) => ({
        id: node.id,
        breakdown: node.nodeName,
        percentage: null,
        amount: null,
        containsTakeoffs: this.doesNodeContainTakeoffs(node.id, node.treeId, auditTrailItems),
      }))
      .sort((a, b) => a.breakdown.localeCompare(b.breakdown));

    this.breakdownItems.set(items);

    if (this.mepGrid?.dxGrid?.instance) {
      const instance = this.mepGrid.dxGrid.instance;
      instance.option('dataSource', items);
      instance.refresh();
    } else {
      this.gridOptions = this.gridConfig.getGridOptions(
        items,
        this.currencySymbol,
        () => this.calculateToBeDistributed(),
        () => this.onCreateNewTagClick()
      );
    }
  }

  private doesNodeContainTakeoffs(nodeId: string, treeId: string, lineItems: EstimateLineItem[]): boolean {
    return lineItems.some((item) => {
      if (!item.wbsMetadata) return false;

      return Object.values(item.wbsMetadata).some((metadata: any) => {
        return metadata && metadata.nodeId === nodeId && metadata.treeId === treeId;
      });
    });
  }

  onSelectionChanged(event: any): void {
    this.selectedItemKeys.set(event.selectedRowKeys || []);
  }

  onCreateNewTagClick(): void {
    const activeTab = this.activeTabId();
    if (!activeTab) return;

    const activeTree = this.estimatesApi
      .estimateWbsTreeList()
      ?.find((tree) => this.getWbsDataFieldName(tree.name) === activeTab);

    if (activeTree) {
      this.wbsApi.categoryWbsTagId.set(activeTree.id);
      this.isCreateWbsPopupVisible.set(true);
    }
  }

  closeCreateNewTagPopUp(): void {
    this.isCreateWbsPopupVisible.set(false);
  }
}
