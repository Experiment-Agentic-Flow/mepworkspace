import {
  Component,
  TemplateRef,
  ViewChild,
  signal,
  inject,
  effect,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  input,
  computed,
  AfterViewInit,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { DxToolbarModule } from 'devextreme-angular/ui/toolbar';
import { CostAllocationWbsGridConfig } from './configuration/cost-allocation-wbs-grid-config';
import { CostAllocationWbsGridColumnDefinition } from './configuration/cost-allocation-wbs-grid-column-definition';
import {
  CostAllocation,
  DeleteWbsCostAllocationRequest,
  UpdateWbsCostAllocation,
  WbsCostAllocation,
} from '@hcworkspace/hcui/closeout/model';
import { CreateWbsTagComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { featureScopeName } from '../../transloco.scope';

interface WbsCategoryTab {
  id: string;
  labelKey: string;
  active: boolean;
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
export class CostAllocationWbsTabsComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: false }) mepGrid!: MEPGridComponent;
  @ViewChild('costAllocationHeaderText', { static: true }) costAllocationHeaderText!: TemplateRef<any>;
  selectedCostAllocations = input<CostAllocation[]>([]);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly closeoutFacade = inject(CloseoutFacade);
  private readonly wbsApi = inject(HcuiWbsApi);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly gridConfig = inject(CostAllocationWbsGridConfig);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';
  private readonly estimatesApi = inject(EstimatesApi);

  tabs = signal<WbsCategoryTab[]>([]);
  activeTabId = signal<string | null>(null);
  selectedItemKeys = signal<string[]>([]);
  currencySymbol = signal<string>('$');
  gridOptions!: MEPGridOptions;
  isCreateWbsPopupVisible = signal(false);

  // ── Header text ──
  headerText = computed(() => {
    const selected = this.selectedCostAllocations();
    const label = this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.costAllocationHeader`);
    if (selected.length === 1) {
      const resolved = this.closeoutFacade.costAllocations().find((a) => a.id === selected[0].id) ?? selected[0];
      const cost = resolved.cost ?? 0;
      const symbol = this.currencySymbol();
      return `${label} (${symbol}${cost.toFixed(2)})`;
    }
    return label;
  });

  // ── Percentage total for the totals row ──
  percentageTotalDisplay = computed<{ value: number | null; text: string }>(() => {
    const selected = this.selectedCostAllocations();
    const activeCategoryId = this.getActiveCategoryId();
    if (!selected.length || !activeCategoryId) {
      return { value: 0, text: '0.000%' };
    }

    const allAllocations = this.closeoutFacade.costAllocations();
    const resolved = selected.map((s) => allAllocations.find((a) => a.id === s.id) ?? s);

    const sums = resolved.map((ca) =>
      (ca.wbsCostAllocations ?? [])
        .filter((wbs) => wbs.categoryId === activeCategoryId)
        .reduce((acc, wbs) => acc + (wbs.allocatedPercentage ?? 0), 0)
    );

    const allSame = sums.every((s) => Math.abs(s - sums[0]) < 0.0005);
    if (selected.length > 1 && !allSame) {
      const multiText = this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.multipleValues`);
      return { value: null, text: multiText };
    }

    return { value: sums[0], text: `${sums[0].toFixed(3)}%` };
  });

  // ── Cost total for the totals row (single-cost only) ──
  costTotalDisplay = computed(() => {
    const selected = this.selectedCostAllocations();
    const activeCategoryId = this.getActiveCategoryId();
    if (selected.length !== 1 || !activeCategoryId) return '';

    const allAllocations = this.closeoutFacade.costAllocations();
    const resolved = allAllocations.find((a) => a.id === selected[0].id) ?? selected[0];
    const sum = (resolved.wbsCostAllocations ?? [])
      .filter((wbs) => wbs.categoryId === activeCategoryId)
      .reduce((acc, wbs) => acc + (wbs.allocatedCost ?? 0), 0);
    return `${this.currencySymbol()}${sum.toFixed(2)}`;
  });

  /** Static cache of WBS cost allocations by tree name (populated once). */
  private readonly allWbsTagsByTree = signal(new Map<string, WbsCostAllocation[]>());

  /**
   * Derives the current tab's cost items from the active tab
   * and the static WBS cost allocation cache.
   */
  wbsCostItems = computed(() => {
    const activeTab = this.activeTabId();
    const tagsByTree = this.allWbsTagsByTree();
    if (!activeTab) return [];
    return tagsByTree.get(activeTab) || [];
  });

  constructor() {
    this.hcuiEstimatesApi.currencySymbol$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((symbol) => this.currencySymbol.set(symbol));

    effect(() => {
      const activeId = this.activeTabId();
      if (activeId) {
        this.localStorageService.set(this.ACTIVE_TAB_STORAGE_KEY, activeId);
      }
    });

    effect(() => {
      this.selectedCostAllocations(); // track signal
      this.applyColumnVisibility();
    });

    effect(() => {
      const currentTrees = this.hcuiEstimatesApi.estimateWbsTreeList();
      const allNodes = this.wbsApi.wbsNodesList();
      if (!currentTrees.length || !allNodes.length) return;

      const map = new Map<string, WbsCostAllocation[]>();
      currentTrees.forEach((tree) => {
        const treeNodes = allNodes.filter((node) => node.treeId === tree.id);
        const costAllocations = treeNodes.map((node) => this.mapNodeToCostAllocation(node));
        map.set(this.getWbsDataFieldName(tree.name), costAllocations);
      });
      this.allWbsTagsByTree.set(map);
    });

    // Refresh the grid whenever wbsCostItems changes
    effect(() => {
      const items = this.wbsCostItems();
      this.refreshGrid(items);
    });

    this.initializeTabs();
    this.gridOptions = this.gridConfig.getGridOptions(
      [],
      () => this.onCreateNewTagClick(),
      () => this.onClearClick(),
      (event) => this.onSelectionChanged(event),
      this.selectedItemKeys,
      this.selectedCostAllocations,
      this.costAllocationHeaderText,
      {
        percentageText: () => this.percentageTotalDisplay().text,
        costText: () => this.costTotalDisplay(),
      },
      (e) => this.onRowUpdating(e)
    );
  }

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.wbsCostItems(),
      () => this.onCreateNewTagClick(),
      () => this.onClearClick(),
      (event) => this.onSelectionChanged(event),
      this.selectedItemKeys,
      this.selectedCostAllocations,
      this.costAllocationHeaderText,
      {
        percentageText: () => this.percentageTotalDisplay().text,
        costText: () => this.costTotalDisplay(),
      },
      (e) => this.onRowUpdating(e)
    );
  }

  /**
   * Handle row updating event when user edits allocatedPercentage or allocatedCost
   */
  private onRowUpdating(e: any): void {
    const selectedAllocations = this.selectedCostAllocations();

    if (selectedAllocations.length === 0) {
      return;
    }

    const updatedWbsAllocation: WbsCostAllocation = {
      ...e.oldData,
      ...e.newData,
    };

    // When $ amount is edited, calculate and store the % (as per AC: "the % value is stored")
    if ('allocatedCost' in e.newData) {
      const selectedAllocation = selectedAllocations[0];
      const resolvedAllocation =
        this.closeoutFacade.costAllocations().find((a) => a.id === selectedAllocation.id) ?? selectedAllocation;
      const costAmount = resolvedAllocation.cost ?? 0;
      const allocatedCost = e.newData.allocatedCost ?? 0;
      updatedWbsAllocation.allocatedPercentage = costAmount > 0 ? (allocatedCost / costAmount) * 100 : 0;
    }

    // Create a list of UpdateWbsCostAllocation with the selected cost allocation IDs
    const updates: UpdateWbsCostAllocation[] = selectedAllocations.map((costAllocation) => ({
      costAllocationId: costAllocation.id,
      wbsCostAllocations: [updatedWbsAllocation],
    }));

    this.closeoutFacade.updateCostAllocation(updates);
  }

  ngAfterViewInit(): void {
    this.refreshGrid(this.wbsCostItems());
  }

  onTabClick(tabId: string): void {
    this.tabs.set(this.tabs().map((tab) => ({ ...tab, active: tab.id === tabId })));
    this.activeTabId.set(tabId);
  }

  onSelectionChanged(event: any): void {
    this.selectedItemKeys.set(event.selectedRowKeys || []);
  }

  /**
   * Map WBS node to WbsCostAllocation type
   * If exactly one cost allocation is selected, use its allocatedPercentage and allocatedCost by tagId if exists.
   */
  private mapNodeToCostAllocation(node: WbsNode): WbsCostAllocation {
    const selectedAllocations = this.selectedCostAllocations();
    let allocatedPercentage = 0;
    let allocatedCost = 0;

    if (selectedAllocations.length === 1) {
      // Use the store's costAllocations to get the latest data after updates
      const costAllocation =
        this.closeoutFacade.costAllocations().find((a) => a.id === selectedAllocations[0].id) ?? selectedAllocations[0];

      const wbsAllocation = costAllocation.wbsCostAllocations?.find((wbs) => wbs.tagId === node.id);
      allocatedPercentage = wbsAllocation?.allocatedPercentage ?? 0;
      allocatedCost = wbsAllocation?.allocatedCost ?? 0;
    } else if (selectedAllocations.length > 1) {
      // Resolve each allocation against the store for the latest data
      const resolvedAllocations = selectedAllocations.map(
        (sa) => this.closeoutFacade.costAllocations().find((a) => a.id === sa.id) ?? sa
      );

      const percentages = resolvedAllocations.map(
        (ca) => ca.wbsCostAllocations?.find((wbs) => wbs.tagId === node.id)?.allocatedPercentage ?? 0
      );

      const allSame = percentages.every((p) => p === percentages[0]);
      allocatedPercentage = allSame ? percentages[0] : null;
    }

    return {
      tagId: node.id,
      tagName: node.nodeName,
      categoryId: node.treeId,
      allocatedPercentage,
      allocatedCost,
      containsTakeoffs: false,
    };
  }

  /**
   * Initialize tabs from estimate WBS trees and restore last active tab
   */
  private initializeTabs(): void {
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

  private getTabsFromEstimateWbs(): WbsCategoryTab[] {
    return (this.hcuiEstimatesApi.estimateWbsTreeList() || []).map((tree) => ({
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

  /**
   * Refresh the grid with new data source
   */
  private applyColumnVisibility(): void {
    const instance = this.mepGrid?.dxGrid?.instance;
    if (!instance || typeof instance.columnOption !== 'function') return;
    const shouldShowAmountColumn = this.selectedCostAllocations().length <= 1;
    instance.columnOption('allocatedPercentage', 'visible', true);
    instance.columnOption('allocatedCost', 'visible', shouldShowAmountColumn);
  }

  private refreshGrid(items: WbsCostAllocation[]): void {
    if (this.mepGrid?.dxGrid?.instance) {
      const instance = this.mepGrid.dxGrid.instance;
      instance.option('dataSource', items);
      instance.refresh();
    } else {
      this.gridOptions = this.gridConfig.getGridOptions(
        items,
        () => this.onCreateNewTagClick(),
        () => this.onClearClick(),
        (event) => this.onSelectionChanged(event),
        this.selectedItemKeys,
        this.selectedCostAllocations,
        this.costAllocationHeaderText,
        {
          percentageText: () => this.percentageTotalDisplay().text,
          costText: () => this.costTotalDisplay(),
        },
        (e) => this.onRowUpdating(e)
      );
    }
  }

  onCreateNewTagClick(): void {
    const activeTab = this.activeTabId();
    if (!activeTab) return;

    const activeTree = this.hcuiEstimatesApi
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

  onClearClick(): void {
    const tagIds = this.selectedItemKeys();
    if (!tagIds || tagIds.length === 0) return;

    const request: DeleteWbsCostAllocationRequest = {
      estimateId: this.estimatesApi.selectedEstimateId(),
      costAllocationIds: this.selectedCostAllocations().map((ca) => ca.id),
      tagIds: tagIds,
    };

    this.closeoutFacade.deleteWbsCostAllocation(request);
  }

  // ── Helper: resolve active tab → tree ID ──
  private getActiveCategoryId(): string | null {
    const activeTab = this.activeTabId();
    if (!activeTab) return null;
    const tree = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      ?.find((t) => this.getWbsDataFieldName(t.name) === activeTab);
    return tree?.id ?? null;
  }
}
