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
  untracked,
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
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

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
  takeoffTagIds = input<string[]>([]);
  private readonly destroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly closeoutFacade = inject(CloseoutFacade);
  private readonly wbsApi = inject(HcuiWbsApi);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly gridConfig = inject(CostAllocationWbsGridConfig);
  private readonly ACTIVE_TAB_STORAGE_KEY = 'cost-allocation-active-tab';
  private readonly estimatesApi = inject(EstimatesApi);
  // Tolerance for floating-point comparison (0.005 allows for rounding errors in 3 decimal places)
  private readonly FLOATING_POINT_TOLERANCE = 0.005;
  private lastSelectedRowKeys: string[] = [];
  private lastClickedRowIndex: number | null = null;

  tabs = signal<WbsCategoryTab[]>([]);
  activeTabId = signal<string | null>(null);
  selectedItemKeys = signal<string[]>([]);
  currencySymbol = signal<string>('$');
  gridOptions!: MEPGridOptions;
  isCreateWbsPopupVisible = signal(false);

  // Derived signal to cleanly track and diff selected Cost IDs
  private readonly selectedCostIds = computed(() => this.selectedCostAllocations().map((allocation) => allocation.id), {
    equal: (prev, curr) => prev.length === curr.length && prev.every((id) => curr.includes(id)),
  });

  isFillBalanceDisabled = computed(() => {
    const selectedKeys = this.selectedItemKeys();
    if (!selectedKeys || selectedKeys.length === 0) return true;

    const selectedAllocations = this.selectedCostAllocations();
    if (!selectedAllocations || selectedAllocations.length === 0) return true;

    const activeCategoryId = this.getActiveCategoryId();
    const resolvedAllocations = this.resolveSelectedAllocations(selectedAllocations);

    // Check if any selected row already has a non-zero allocated % for any selected cost allocation
    // Use tolerance for floating-point comparison
    const hasNonZeroSelectedRow = selectedKeys.some((tagId) =>
      resolvedAllocations.some((resolved) =>
        (resolved.wbsCostAllocations ?? []).some(
          (wbs) =>
            wbs.tagId === tagId &&
            wbs.categoryId === activeCategoryId &&
            Math.abs(wbs.allocatedPercentage ?? 0) > this.FLOATING_POINT_TOLERANCE
        )
      )
    );
    if (hasNonZeroSelectedRow) return true;

    // Check if there is a remainder (total % < 100%) for at least one selected cost allocation
    const hasRemainder = resolvedAllocations.some((resolved) => {
      const totalAllocated = (resolved.wbsCostAllocations ?? [])
        .filter((wbs) => wbs.categoryId === activeCategoryId)
        .reduce((sum, wbs) => sum + (wbs.allocatedPercentage ?? 0), 0);
      // Use tolerance to account for floating-point precision errors
      return totalAllocated < 100 - this.FLOATING_POINT_TOLERANCE;
    });

    return !hasRemainder;
  });

  headerText = computed(() => {
    const selectedCostAllocations = this.selectedCostAllocations();
    const label = this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.costAllocationHeader`);
    if (selectedCostAllocations.length === 1) {
      const resolved = this.resolveSelectedAllocations(selectedCostAllocations)[0];
      const cost = resolved.cost ?? 0;
      const symbol = this.currencySymbol();
      return `${label} (${symbol}${cost.toFixed(2)})`;
    }
    return label;
  });

  percentageTotalDisplay = computed<{ value: number | null; text: string }>(() => {
    const selectedCostAllocations = this.selectedCostAllocations();
    const activeCategoryId = this.getActiveCategoryId();
    if (!selectedCostAllocations.length || !activeCategoryId) {
      return { value: 0, text: '0.000%' };
    }

    const resolved = this.resolveSelectedAllocations(selectedCostAllocations);

    const sums = resolved.map((ca) =>
      (ca.wbsCostAllocations ?? [])
        .filter((wbs) => wbs.categoryId === activeCategoryId)
        .reduce((acc, wbs) => acc + (wbs.allocatedPercentage ?? 0), 0)
    );

    const allSame = sums.every((s) => Math.abs(s - sums[0]) < 0.0005);
    if (selectedCostAllocations.length > 1 && !allSame) {
      const multiText = this.translocoService.translate(`${featureScopeName}.wbsCostAllocation.multipleValues`);
      return { value: null, text: multiText };
    }

    return { value: sums[0], text: `${sums[0].toFixed(3)}%` };
  });

  costTotalDisplay = computed(() => {
    const selectedCostAllocations = this.selectedCostAllocations();
    const activeCategoryId = this.getActiveCategoryId();
    if (selectedCostAllocations.length !== 1 || !activeCategoryId) return '';

    const resolved = this.resolveSelectedAllocations(selectedCostAllocations)[0];
    const sum = (resolved.wbsCostAllocations ?? [])
      .filter((wbs) => wbs.categoryId === activeCategoryId)
      .reduce((acc, wbs) => acc + (wbs.allocatedCost ?? 0), 0);
    return `${this.currencySymbol()}${sum.toFixed(2)}`;
  });

  /** Static cache of WBS cost allocations by tree name (populated once). */
  private readonly allWbsTagsByTree = signal(new Map<string, WbsCostAllocation[]>());

  /** True when the active tab's WBS tree has at least one node (tag). */
  hasWbsTags = computed(() => {
    const activeTab = this.activeTabId();
    if (!activeTab) return false;
    const tree = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      ?.find((t) => this.getWbsDataFieldName(t.name) === activeTab);
    if (!tree) return false;
    return this.wbsApi.wbsNodesList().some((node) => node.treeId === tree.id);
  });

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
      this.applyColumnVisibility();
    });

    effect(() => {
      this.selectedCostIds();
      untracked(() => {
        this.clearWbsSelection();
      });
    });

    effect(() => {
      const currentTrees = this.hcuiEstimatesApi.estimateWbsTreeList();
      const allNodes = this.wbsApi.wbsNodesList();
      const selectedAllocations = this.selectedCostAllocations();
      if (!currentTrees.length || !allNodes.length) return;

      const resolvedAllocations = this.resolveSelectedAllocations(selectedAllocations);

      const map = new Map<string, WbsCostAllocation[]>();
      currentTrees.forEach((tree) => {
        const treeNodes = allNodes.filter((node) => node.treeId === tree.id);
        const wbsCostAllocations = treeNodes.map((node) => this.mapNodeToCostAllocation(node, resolvedAllocations));

        const activeTagIds = new Set(treeNodes.map((node) => node.id));
        const softDeleteWbsCostAllocations = this.getSoftDeleteWbsAllocation(
          resolvedAllocations,
          tree.id,
          activeTagIds
        );

        map.set(this.getWbsDataFieldName(tree.name), [...wbsCostAllocations, ...softDeleteWbsCostAllocations]);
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
      () => this.onFillBalanceClick(),
      (event) => this.onSelectionChanged(event),
      this.selectedItemKeys,
      this.selectedCostAllocations,
      this.isFillBalanceDisabled,
      this.costAllocationHeaderText,
      {
        percentageText: () => this.percentageTotalDisplay().text,
        costText: () => this.costTotalDisplay(),
      },
      (e) => this.onRowUpdating(e)
    );
    this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<WbsCostAllocation, string>) =>
      this.handleReadOnlyCellClick(e);
  }

  ngOnInit(): void {
    this.gridOptions = this.gridConfig.getGridOptions(
      this.wbsCostItems(),
      () => this.onCreateNewTagClick(),
      () => this.onClearClick(),
      () => this.onFillBalanceClick(),
      (event) => this.onSelectionChanged(event),
      this.selectedItemKeys,
      this.selectedCostAllocations,
      this.isFillBalanceDisabled,
      this.costAllocationHeaderText,
      {
        percentageText: () => this.percentageTotalDisplay().text,
        costText: () => this.costTotalDisplay(),
      },
      (e) => this.onRowUpdating(e)
    );
    this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<WbsCostAllocation, string>) =>
      this.handleReadOnlyCellClick(e);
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

    const resolvedAllocations = this.resolveSelectedAllocations(selectedAllocations);

    // When $ amount is edited, calculate and store the %
    if ('allocatedCost' in e.newData) {
      const costAmount = resolvedAllocations[0].cost ?? 0;
      const allocatedCost = e.newData.allocatedCost ?? 0;
      updatedWbsAllocation.allocatedPercentage = costAmount > 0 ? (allocatedCost / costAmount) * 100 : 0;
    }

    // For soft-deleted WBS tags in partial-assignment multi-select, only save against
    // costs that already carry a non-zero allocation to the deleted tag.
    const tagId = updatedWbsAllocation.tagId;
    const activeWbsNodeIds = new Set(this.wbsApi.wbsNodesList().map((n) => n.id));
    const isDeletedTag = tagId != null && !activeWbsNodeIds.has(tagId);

    let targetAllocations = selectedAllocations;
    if (isDeletedTag && selectedAllocations.length > 1) {
      const costsWithExistingAllocation = selectedAllocations.filter((ca, i) =>
        resolvedAllocations[i]?.wbsCostAllocations?.some(
          (w) => w.tagId === tagId && (w.allocatedPercentage !== 0 || w.allocatedCost !== 0)
        )
      );
      // Only restrict to subset when partial assignment (some have it, some don't).
      // When all have the tag (different values), update ALL.
      if (costsWithExistingAllocation.length < selectedAllocations.length) {
        targetAllocations = costsWithExistingAllocation;
      }
    }

    const updates: UpdateWbsCostAllocation[] = targetAllocations.map((costAllocation) => ({
      costAllocationId: costAllocation.id,
      wbsCostAllocations: [updatedWbsAllocation],
    }));
    this.closeoutFacade.updateCostAllocation(updates);
  }

  private resolveSelectedAllocations(selectedAllocations: CostAllocation[]): CostAllocation[] {
    if (selectedAllocations.length === 0) return [];

    const costAllocationsById = new Map(this.closeoutFacade.costAllocations().map((a) => [a.id, a] as const));
    return selectedAllocations.map(
      (selectedAllocation) => costAllocationsById.get(selectedAllocation.id) ?? selectedAllocation
    );
  }

  ngAfterViewInit(): void {
    this.refreshGrid(this.wbsCostItems());
    this.applyColumnVisibility();
  }

  onTabClick(tabId: string): void {
    this.tabs.set(this.tabs().map((tab) => ({ ...tab, active: tab.id === tabId })));
    this.activeTabId.set(tabId);
  }

  onSelectionChanged(event: any): void {
    this.lastSelectedRowKeys = [...(event.selectedRowKeys || [])];
    this.selectedItemKeys.set(event.selectedRowKeys || []);
  }

  /**
   * Handles cell clicks on read-only cells to select/deselect rows
   * Implements behavior matching the Audit Trail grid:
   * - Normal Click: if 0-1 row selected, replace selection; if 2+ rows selected, add clicked row
   * - CTRL+Click: toggle clicked row (add/remove) while keeping other selections
   * - SHIFT+Click: Select range from last selected to current
   */
  handleReadOnlyCellClick(e: DxDataGridTypes.CellClickEvent<WbsCostAllocation, string>): void {
    if (e.rowIndex === undefined || e.rowType !== 'data') {
      return;
    }
    if (e.column?.type === 'selection') {
      e.event?.stopPropagation?.();
      e.event?.stopImmediatePropagation?.();
      return;
    }

    // Only apply custom selection behavior on read-only cells.
    if (e.column?.allowEditing !== false) {
      return;
    }

    const isCtrlOrMeta = !!(e.event?.ctrlKey || e.event?.metaKey);
    const isShift = !!e.event?.shiftKey;

    if (isShift) {
      this.handleShiftCellClick(e.rowIndex, e.component, e.event);
      return;
    }

    if (isCtrlOrMeta) {
      this.handleCtrlCellClick(e.rowIndex, e.component, e.event);
      return;
    }

    this.handleNormalCellClick(e.rowIndex, e.component, e.event);
  }

  private handleCtrlCellClick(rowIndex: number, gridInstance: any, event: any): void {
    const clickContext = this.resolveClickContext(rowIndex, gridInstance, event);
    if (!clickContext) {
      return;
    }
    const { clickedRowKey, selectedRowKeys } = clickContext;
    const isRowSelected = selectedRowKeys.includes(clickedRowKey);

    if (isRowSelected) {
      gridInstance.deselectRows([clickedRowKey]);
    } else {
      gridInstance.selectRows([clickedRowKey], true);
    }

    this.lastClickedRowIndex = rowIndex;
  }

  private handleShiftCellClick(rowIndex: number, gridInstance: any, event: any): void {
    const clickContext = this.resolveClickContext(rowIndex, gridInstance, event);
    if (!clickContext) {
      return;
    }
    const { clickedRowKey, selectedRowKeys } = clickContext;

    let anchorRowIndex: number | null = this.lastClickedRowIndex;
    if (selectedRowKeys.length === 1) {
      const indexFromSelectedKey = gridInstance.getRowIndexByKey(selectedRowKeys[0]);
      anchorRowIndex = indexFromSelectedKey >= 0 ? indexFromSelectedKey : anchorRowIndex;
    }

    if (anchorRowIndex === null || anchorRowIndex < 0) {
      gridInstance.selectRows([clickedRowKey], true);
      this.lastClickedRowIndex = rowIndex;
      return;
    }

    const start = Math.min(anchorRowIndex, rowIndex);
    const end = Math.max(anchorRowIndex, rowIndex);
    const rangeKeys: string[] = [];

    for (let index = start; index <= end; index++) {
      const key = gridInstance.getKeyByRowIndex(index);
      if (key) {
        rangeKeys.push(key);
      }
    }

    const isClickedRowSelected = selectedRowKeys.includes(clickedRowKey);
    if (isClickedRowSelected) {
      gridInstance.deselectRows(rangeKeys);
    } else {
      gridInstance.selectRows(rangeKeys, true);
    }

    this.lastClickedRowIndex = rowIndex;
  }

  private handleNormalCellClick(rowIndex: number, gridInstance: any, event: any): void {
    const clickContext = this.resolveClickContext(rowIndex, gridInstance, event);
    if (!clickContext) {
      return;
    }
    const { clickedRowKey, selectedRowKeys } = clickContext;
    const isRowSelected = selectedRowKeys.includes(clickedRowKey);

    if (isRowSelected) {
      gridInstance.deselectRows([clickedRowKey]);
    } else if (selectedRowKeys.length <= 1) {
      gridInstance.selectRows([clickedRowKey], false);
    } else {
      gridInstance.selectRows([clickedRowKey], true);
    }

    this.lastClickedRowIndex = rowIndex;
  }

  private resolveClickContext(
    rowIndex: number,
    gridInstance: any,
    event: any
  ): { clickedRowKey: string; selectedRowKeys: string[] } | null {
    const clickedRowKey = gridInstance.getKeyByRowIndex(rowIndex);
    if (!clickedRowKey) return null;

    event?.preventDefault?.();
    event?.stopPropagation?.();
    event?.stopImmediatePropagation?.();

    const selectedRowKeys = this.lastSelectedRowKeys.length
      ? this.lastSelectedRowKeys
      : gridInstance.getSelectedRowKeys() || [];

    return { clickedRowKey, selectedRowKeys };
  }

  /**
   * Map WBS node to WbsCostAllocation type
   * If exactly one cost allocation is selected, use its allocatedPercentage and allocatedCost by tagId if exists.
   */
  private mapNodeToCostAllocation(node: WbsNode, selectedAllocations: CostAllocation[]): WbsCostAllocation {
    let allocatedPercentage: number | null = 0;
    let allocatedCost = 0;

    if (selectedAllocations.length === 1) {
      const wbsAllocation = selectedAllocations[0].wbsCostAllocations?.find((wbs) => wbs.tagId === node.id);
      allocatedPercentage = wbsAllocation?.allocatedPercentage ?? 0;
      allocatedCost = wbsAllocation?.allocatedCost ?? 0;
    } else if (selectedAllocations.length > 1) {
      allocatedPercentage = this.getSharedAllocatedPercentage(selectedAllocations, node.id);
    }

    // Check if this tag ID is in the list of tags with takeoffs
    const containsTakeoffs = this.takeoffTagIds().includes(node.id) ?? false;

    return {
      tagId: node.id,
      tagName: node.nodeName,
      categoryId: node.treeId,
      allocatedPercentage,
      allocatedCost,
      containsTakeoffs,
    };
  }

  /**
   * Extract and return soft-deleted WBS tag allocations from the selected costs.
   *
   * A soft-deleted allocation is a WBS cost allocation for a deleted WBS tag that still has
   * non-zero allocation on one or more of the currently selected costs. These allocations
   * must be displayed in the grid to preserve historical allocation data (Audit Trail pattern).
   *
   * @param resolvedAllocations - The currently selected cost allocations, resolved against the store
   * @param treeId - The WBS tree ID to filter soft-deleted allocations by (only return tags for this tree)
   * @param activeTagIds - Set of non-deleted WBS tag IDs; any tag NOT in this set is considered deleted
   * @returns Array of WbsCostAllocation entries for deleted tags with non-zero allocations on selected costs.
   * Tags with zero % and zero $ are excluded (automatically cleaned up).
   */
  private getSoftDeleteWbsAllocation(
    resolvedAllocations: CostAllocation[],
    treeId: string,
    activeTagIds: Set<string>
  ): WbsCostAllocation[] {
    if (resolvedAllocations.length === 0) return [];

    const softDeleteTagMap = new Map<string, WbsCostAllocation>();

    for (const allocation of resolvedAllocations) {
      for (const wbs of allocation.wbsCostAllocations ?? []) {
        if (wbs.categoryId !== treeId || activeTagIds.has(wbs.tagId) || softDeleteTagMap.has(wbs.tagId)) {
          continue;
        }

        const hasNonZeroAllocation = resolvedAllocations.some((a) =>
          a.wbsCostAllocations?.some(
            (w) => w.tagId === wbs.tagId && (w.allocatedPercentage !== 0 || w.allocatedCost !== 0)
          )
        );

        if (!hasNonZeroAllocation) continue;

        let allocatedPercentage: number | null = 0;
        let allocatedCost = 0;

        if (resolvedAllocations.length === 1) {
          allocatedPercentage = wbs.allocatedPercentage ?? 0;
          allocatedCost = wbs.allocatedCost ?? 0;
        } else {
          allocatedPercentage = this.getSharedAllocatedPercentage(resolvedAllocations, wbs.tagId);
        }

        // Check if this soft-deleted tag ID is in the list of tags with takeoffs
        const containsTakeoffs = this.takeoffTagIds().includes(wbs.tagId) ?? false;

        softDeleteTagMap.set(wbs.tagId, {
          tagId: wbs.tagId,
          tagName: wbs.tagName,
          categoryId: wbs.categoryId,
          allocatedPercentage,
          allocatedCost,
          containsTakeoffs,
        });
      }
    }

    return Array.from(softDeleteTagMap.values());
  }

  private getSharedAllocatedPercentage(allocations: CostAllocation[], tagId: string): number | null {
    const percentages = allocations.map(
      (allocation) => allocation.wbsCostAllocations?.find((wbs) => wbs.tagId === tagId)?.allocatedPercentage ?? 0
    );

    // Use tolerance for floating-point comparison
    const allEqual = percentages.every(
      (percentage) => Math.abs(percentage - percentages[0]) < this.FLOATING_POINT_TOLERANCE
    );
    return allEqual ? percentages[0] : null;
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
    // Read the signal BEFORE the grid-instance guard so Angular always
    // tracks it as a dependency and re-runs the effect when selection changes.
    const shouldShowAmountColumn = this.selectedCostAllocations().length <= 1;
    const instance = this.mepGrid?.dxGrid?.instance;
    if (!instance || typeof instance.columnOption !== 'function') return;
    instance.columnOption('allocatedPercentage', 'visible', true);
    instance.columnOption('allocatedCost', 'visible', shouldShowAmountColumn);
  }

  private clearWbsSelection(): void {
    this.selectedItemKeys.set([]);
    this.lastSelectedRowKeys = [];
    this.lastClickedRowIndex = null;
    if (typeof this.mepGrid?.dxGrid?.instance?.clearSelection === 'function') {
      this.mepGrid.dxGrid.instance.clearSelection();
    }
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
        () => this.onFillBalanceClick(),
        (event) => this.onSelectionChanged(event),
        this.selectedItemKeys,
        this.selectedCostAllocations,
        this.isFillBalanceDisabled,
        this.costAllocationHeaderText,
        {
          percentageText: () => this.percentageTotalDisplay().text,
          costText: () => this.costTotalDisplay(),
        },
        (e) => this.onRowUpdating(e)
      );
      this.gridOptions.onCellClick = (e: DxDataGridTypes.CellClickEvent<WbsCostAllocation, string>) =>
        this.handleReadOnlyCellClick(e);
    }
  }

  onCreateNewTagClick(): void {
    const activeCategoryId = this.getActiveCategoryId();
    if (!activeCategoryId) return;

    this.wbsApi.categoryWbsTagId.set(activeCategoryId);
    this.isCreateWbsPopupVisible.set(true);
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

  onFillBalanceClick(): void {
    const tagIds = this.selectedItemKeys();
    if (!tagIds || tagIds.length === 0) return;

    const selectedAllocations = this.selectedCostAllocations();
    if (!selectedAllocations || selectedAllocations.length === 0) return;

    const wbsItems = this.wbsCostItems();
    const selectedWbsItems = wbsItems.filter((item) => tagIds.includes(item.tagId));
    if (selectedWbsItems.length === 0) return;

    const activeCategoryId = this.getActiveCategoryId();
    const resolvedAllocations = this.resolveSelectedAllocations(selectedAllocations);

    const updates: UpdateWbsCostAllocation[] = selectedAllocations.map((sa, i) => {
      const resolved = resolvedAllocations[i];
      const totalAllocated = (resolved.wbsCostAllocations ?? [])
        .filter((wbs) => wbs.categoryId === activeCategoryId)
        .reduce((sum, wbs) => sum + (wbs.allocatedPercentage ?? 0), 0);
      const remainder = Math.max(0, 100 - totalAllocated);
      const perRowPercent = remainder / selectedWbsItems.length;
      const costAmount = resolved.cost ?? 0;
      const perRowCost = (perRowPercent / 100) * costAmount;

      const wbsCostAllocations: WbsCostAllocation[] = selectedWbsItems.map((item) => ({
        tagId: item.tagId,
        tagName: item.tagName,
        categoryId: item.categoryId,
        allocatedPercentage: perRowPercent,
        allocatedCost: perRowCost,
        containsTakeoffs: item.containsTakeoffs ?? false,
      }));

      return {
        costAllocationId: sa.id,
        wbsCostAllocations,
      };
    });

    this.closeoutFacade.updateCostAllocation(updates);
  }

  private getActiveCategoryId(): string | null {
    const activeTab = this.activeTabId();
    if (!activeTab) return null;
    const tree = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      ?.find((t) => this.getWbsDataFieldName(t.name) === activeTab);
    return tree?.id ?? null;
  }
}
