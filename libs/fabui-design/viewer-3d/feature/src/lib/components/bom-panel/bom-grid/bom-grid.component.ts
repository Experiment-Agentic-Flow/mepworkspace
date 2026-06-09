import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ViewChild,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import {
  ModusWcButtonComponent,
  ModusWcCheckboxComponent,
  ModusWcBadgeComponent,
  ModusWcTextInputComponent,
  ModusWcSwitchComponent,
  ModusWcChipComponent,
  ModusWcTooltipComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  BOMItem,
  BOMCategory,
  BOMItemStatus,
  BOMSummary,
  WorkPackage,
  Spool,
  MaterialTotalBySize,
} from '../bom.models';
import { ModelFilterState } from '../../model-panel/filters-tab/filter.models';
import { BOMGridFilterState } from '@hcworkspace/fabui-design/shared/data-access';
import {
  STORAGE_KEYS,
  UI_TIMING,
  extractModusValue,
  extractModusNumberValue,
} from '@hcworkspace/fabui-design/shared/util';

interface GridColumnLike {
  groupIndex?: number;
  selector?: ((item: BOMItem) => unknown) | string;
  dataField?: string;
  type?: string;
}

interface GridVisibleRow {
  key: unknown;
  rowType: string;
  groupIndex?: number;
  data?: BOMItem;
  isExpanded?: boolean;
}

interface GridOptionChangedEvent {
  name?: string;
  value?: GridSortDescriptor[] | null;
}

interface GridSortDescriptor {
  selector?: string;
  desc?: boolean;
}

interface GridRowClickEvent {
  event?: Event;
  column?: GridColumnLike;
  rowType?: string;
  isExpanded?: boolean;
  key?: unknown;
  groupIndex?: number;
  data?: BOMItem;
}

interface GridSelectionChangedEvent {
  selectedRowKeys?: unknown[];
  selectedRowsData?: BOMItem[];
}

interface GroupRowCheckboxEvent {
  row: GridVisibleRow;
  event?: Event;
}

interface RowPreparedEvent {
  rowType?: string;
  rowElement: HTMLElement;
  key: unknown;
  groupIndex?: number;
}

const EMPTY_BOM_SUMMARY: BOMSummary = {
  totalItems: 0,
  totalQuantity: 0,
  totalWeight: 0,
  totalCost: 0,
  categoryCounts: {} as Record<BOMCategory, number>,
  statusCounts: {} as Record<BOMItemStatus, number>,
  workPackageCounts: {},
  materialTotalsBySize: [],
};


@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcCheckboxComponent,
    ModusWcTextInputComponent,
    ModusWcSwitchComponent,
    ModusWcChipComponent,
    ModusWcTooltipComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
  ],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomGridComponent implements OnInit, OnDestroy {
  @ViewChild(DxDataGridComponent) dataGrid!: DxDataGridComponent;

  // Inputs
  items = input<BOMItem[]>([]);
  workPackages = input<WorkPackage[]>([]);
  spools = input<Spool[]>([]);
  externalFilterState = input<ModelFilterState | undefined>(undefined);
  loading = input(false);
  autoSelectEnabled = input(true);
  itemCount = input(1000);

  // External selection input (from parent component - for viewer selection sync)
  externalSelectedItems = input<BOMItem[]>([]);

  /**
   * Set of Revit Element Unique IDs (or their suffixes) that exist in the loaded 3D model.
   * When `filterInModelOnly` is on, only BOM items whose `revitElementIds` intersect this set are shown.
   */
  modelElementIds = input<Set<string>>(new Set());

  /**
   * When non-empty, restricts the grid to BOM items whose `revitElementIds` intersect this set.
   * Used by the focus view to show only elements belonging to a specific assembly or work package.
   */
  focusRevitIds = input<Set<string>>(new Set());

  // Outputs
  itemSelected = output<BOMItem>();
  itemsSelected = output<BOMItem[]>();
  autoSelectToggled = output<boolean>();
  exportRequested = output<'csv' | 'excel'>();

  // Tooltip state for "Link to 3D" toggle
  linkTo3DTooltipVisible = signal(false);
  private linkTo3DTooltipTimeout: ReturnType<typeof setTimeout> | null = null;
  createAssemblyRequested = output<BOMItem[]>();
  createWorkPackageRequested = output<BOMItem[]>();
  dataLoadCountChanged = output<number>();
  gridStateChanged = output<BOMGridFilterState>();

  // Input for external grid state (from BomStateService)
  gridState = input<BOMGridFilterState | null>(null);
  private _lastAppliedStateString = '';

  // State
  selectedItems = signal<BOMItem[]>([]);
  searchTerm = signal('');
  groupBy = signal<'none' | 'category' | 'workPackage' | 'spool' | 'assembly'>('none');
  filterCategory = signal<BOMCategory | 'all'>('all');
  filterWorkPackage = signal<string>('all');
  filterSpool = signal<string>('all');
  filterStatus = signal<BOMItemStatus | 'all'>('all');
  toolbarCollapsed = signal<boolean>(false);

  // DevExtreme sort state
  private sortColumn = signal<string | null>(null);
  private sortDirection = signal<'asc' | 'desc'>('asc');

  // Selection state for reactivity
  selectionUpdateTrigger = signal<number>(0);

  // Track if we're applying external state (to avoid circular updates)
  private isApplyingExternalState = false;

  // Track if we're applying external selection (to avoid emitting back to parent)
  private isApplyingExternalSelection = false;

  // Grid configuration
  pageSize = 500;
  allowedPageSizes = [25, 50, 100, 250, 500];

  // Column visibility
  visibleColumns = signal<Set<string>>(
    new Set([
      'partNumber',
      'name',
      'category',
      'quantity',
      'size',
      'length',
      'weight',
      'totalWeight',
      'workPackageName',
      'status',
    ])
  );

  // Load size options
  loadSizeOptions = [
    { value: '100', label: 'Loading: 100 items' },
    { value: '500', label: 'Loading: 500 items' },
    { value: '1000', label: 'Loading: 1,000 items' },
    { value: '2000', label: 'Loading: 2,000 items' },
    { value: '5000', label: 'Loading: 5,000 items' },
    { value: '10000', label: 'Loading: 10,000 items' },
  ];

  filteredItems = computed(() => this.applyAllBomFilters());

  bomGridDataSource = computed(() => {
    const filtered = this.filteredItems();
    // #region agent log
    const _dsT0 = performance.now();
    // #endregion
    const ds = new DataSource({
      store: new ArrayStore({ data: filtered, key: 'id' }),
      paginate: true,
      pageSize: this.pageSize,
    });
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-grid.component.ts:bomGridDataSource',message:'DataSource created',data:{itemCount:filtered.length,elapsedMs:performance.now()-_dsT0},timestamp:Date.now(),hypothesisId:'B1'})}).catch(()=>{});
    // #endregion
    return ds;
  });

  gridDataSourceForView = computed(() => this.bomGridDataSource());

  partNumberInitialSort = computed<'asc' | undefined>(() => undefined);

  /** Summary stats; updated on idle after `filteredItems` changes so initial grid paint is not blocked by O(n) aggregation. */
  summary = signal<BOMSummary>(EMPTY_BOM_SUMMARY);

  /**
   * Single-pass filter equivalent to the previous chained `.filter()` calls (fewer allocations).
   */
  private applyAllBomFilters(): BOMItem[] {
    // #region agent log
    const _filterT0 = performance.now();
    // #endregion
    const source = this.items();
    const search = this.searchTerm().toLowerCase();
    const internalCategory = this.filterCategory();
    const internalWp = this.filterWorkPackage();
    const internalSpool = this.filterSpool();
    const internalStatus = this.filterStatus();
    const linkedTo3D = this.autoSelectEnabled();
    // When linked to 3D the parent computes a set of visible Revit IDs (model presence + external filters).
    // The grid only needs this single membership check; all external filter logic lives in the parent.
    const modelIds = linkedTo3D ? this.modelElementIds() : undefined;
    const focusIds = this.focusRevitIds();
    const hasFocusFilter = focusIds.size > 0;

    const out: BOMItem[] = [];
    for (const item of source) {
      if (hasFocusFilter) {
        const ids = item.revitElementIds;
        if (!ids || ids.length === 0) {
          continue;
        }
        const inFocus = ids.some((rid) => {
          if (focusIds.has(rid)) return true;
          const dash = rid.lastIndexOf('-');
          return dash >= 0 && focusIds.has(rid.slice(dash + 1));
        });
        if (!inFocus) continue;
      }

      if (modelIds && modelIds.size > 0) {
        const ids = item.revitElementIds;
        if (!ids || ids.length === 0) {
          continue;
        }
        const inModel = ids.some((rid) => {
          if (modelIds.has(rid)) return true;
          const dash = rid.lastIndexOf('-');
          return dash >= 0 && modelIds.has(rid.slice(dash + 1));
        });
        if (!inModel) continue;
      }

      if (search) {
        const mat = item.properties['material']?.toString().toLowerCase() ?? '';
        if (
          !item.partNumber.toLowerCase().includes(search) &&
          !item.name.toLowerCase().includes(search) &&
          !item.familyName.toLowerCase().includes(search) &&
          !(item.workPackageName?.toLowerCase().includes(search) ?? false) &&
          !(item.spoolName?.toLowerCase().includes(search) ?? false) &&
          !mat.includes(search)
        ) {
          continue;
        }
      }

      if (internalCategory !== 'all' && item.category !== internalCategory) {
        continue;
      }
      if (internalWp !== 'all' && item.workPackageId !== internalWp) {
        continue;
      }
      if (internalSpool !== 'all' && item.spoolId !== internalSpool) {
        continue;
      }
      if (internalStatus !== 'all' && item.status !== internalStatus) {
        continue;
      }

      out.push(item);
    }
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-grid.component.ts:applyAllBomFilters',message:'applyAllBomFilters completed',data:{inputCount:source.length,outputCount:out.length,elapsedMs:performance.now()-_filterT0},timestamp:Date.now(),hypothesisId:'B2'})}).catch(()=>{});
    // #endregion
    return out;
  }

  private computeSummaryFromItems(items: BOMItem[]): BOMSummary {
    const categoryCounts = {} as Record<BOMCategory, number>;
    const statusCounts = {} as Record<BOMItemStatus, number>;
    const workPackageCounts = {} as Record<string, number>;

    let totalQuantity = 0;
    let totalWeight = 0;
    let totalCost = 0;

    const materialGroups = new Map<string, MaterialTotalBySize>();

    for (const item of items) {
      totalQuantity += item.quantity;
      totalWeight += item.totalWeight || 0;
      totalCost += item.totalCost || 0;

      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      if (item.workPackageName) {
        workPackageCounts[item.workPackageName] = (workPackageCounts[item.workPackageName] || 0) + 1;
      }

      if (item.size && item.length && ['Pipe', 'Ductwork'].includes(item.category)) {
        const materialSpec = item.materialSpecification || (item.properties['material'] as string) || 'Unknown';
        const groupKey = `${item.size}|${item.category}|${materialSpec}`;

        if (!materialGroups.has(groupKey)) {
          const standardLength = this.getStandardLength(item.category, item.size, materialSpec);

          materialGroups.set(groupKey, {
            size: item.size,
            category: item.category,
            materialSpec,
            totalLength: 0,
            totalQuantity: 0,
            totalWeight: 0,
            fullLengths: 0,
            standardLength,
          });
        }

        const group = materialGroups.get(groupKey)!;
        const itemLength = item.length * item.quantity;
        group.totalLength += itemLength;
        group.totalQuantity += item.quantity;
        group.totalWeight += item.totalWeight || 0;

        if (group.standardLength) {
          group.fullLengths = Math.ceil(group.totalLength / group.standardLength);
        }
      }
    }

    return {
      totalItems: items.length,
      totalQuantity,
      totalWeight: Math.round(totalWeight * 100) / 100,
      totalCost: Math.round(totalCost * 100) / 100,
      categoryCounts,
      statusCounts,
      workPackageCounts,
      materialTotalsBySize: Array.from(materialGroups.values()),
    };
  }

  /**
   * Get standard length for pipe/duct based on category and material
   * Standard pipe lengths: 20' or 21' depending on material type
   */
  private getStandardLength(category: BOMCategory, size: string, materialSpec: string): number {
    // Default standard lengths
    if (category === 'Pipe') {
      // Carbon steel and stainless steel typically come in 21' lengths
      if (materialSpec.toLowerCase().includes('carbon steel') || materialSpec.toLowerCase().includes('stainless')) {
        return 21;
      }
      // Copper typically comes in 20' lengths
      if (materialSpec.toLowerCase().includes('copper')) {
        return 20;
      }
      // PVC/CPVC typically come in 20' lengths
      if (materialSpec.toLowerCase().includes('pvc') || materialSpec.toLowerCase().includes('cpvc')) {
        return 20;
      }
      // Default to 20' for unknown materials
      return 20;
    }

    if (category === 'Ductwork') {
      // Ductwork typically comes in 20' or 10' sections
      return 20;
    }

    return 20; // Default
  }

  // Work package options (computed from input)
  workPackageOptions = computed(() => [
    { value: 'all', label: 'All Work Packages' },
    ...this.workPackages().map((wp) => ({ value: wp.id, label: wp.name })),
  ]);

  // Assembly options (computed from input - internally still called spools for data compatibility)
  spoolOptions = computed(() => [
    { value: 'all', label: 'All Assemblies' },
    ...this.spools().map((sp) => ({ value: sp.id, label: sp.name })),
  ]);

  // Check if any filters are active
  hasActiveFilters = computed(() => {
    return (
      this.searchTerm() !== '' ||
      this.filterCategory() !== 'all' ||
      this.filterWorkPackage() !== 'all' ||
      this.filterSpool() !== 'all' ||
      this.filterStatus() !== 'all'
    );
  });

  constructor() {
    // Sync external selection input - apply when changed (with comparison to avoid loops)
    let prevExternalIds: string[] = [];
    effect(() => {
      const value = this.externalSelectedItems();
      const newIds = [...value.map((i) => i.id)].sort();
      if (JSON.stringify(newIds) !== JSON.stringify(prevExternalIds)) {
        prevExternalIds = newIds;
        this.applyExternalSelection(value);
      }
    });

    // Sync grid state input - apply when changed (with comparison to avoid loops)
    effect(() => {
      const value = this.gridState();
      if (!value) return;
      const valueString = JSON.stringify(value);
      if (valueString !== this._lastAppliedStateString) {
        this._lastAppliedStateString = valueString;
        this.applyGridState(value);
      }
    });

    // Emit grid state changes whenever filters/sort change
    effect(() => {
      this.searchTerm();
      this.groupBy();
      this.filterCategory();
      this.filterWorkPackage();
      this.filterSpool();
      this.filterStatus();
      this.sortColumn();
      this.sortDirection();

      if (!this.isApplyingExternalState) {
        this.emitGridState();
      }
    });

    // Defer O(n) summary aggregation so the grid can paint before heavy totals run
    effect((onCleanup) => {
      this.filteredItems();
      let idleHandle: number | undefined;
      const run = (): void => {
        // #region agent log
        const _sumT0 = performance.now();
        // #endregion
        this.summary.set(this.computeSummaryFromItems(this.filteredItems()));
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-grid.component.ts:summary-effect',message:'Summary computed',data:{elapsedMs:performance.now()-_sumT0},timestamp:Date.now(),hypothesisId:'B4'})}).catch(()=>{});
        // #endregion
      };
      if (typeof requestIdleCallback !== 'undefined') {
        idleHandle = requestIdleCallback(run, { timeout: 500 });
      } else {
        idleHandle = window.setTimeout(run, 0) as unknown as number;
      }
      onCleanup(() => {
        if (idleHandle !== undefined) {
          if (typeof cancelIdleCallback !== 'undefined') {
            cancelIdleCallback(idleHandle);
          } else {
            clearTimeout(idleHandle as unknown as ReturnType<typeof setTimeout>);
          }
        }
      });
    });
  }


  private bannerDismissTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    // Load toolbar collapsed state from localStorage
    const saved = localStorage.getItem(STORAGE_KEYS.bomToolbarCollapsed);
    if (saved !== null) {
      this.toolbarCollapsed.set(saved === 'true');
    }

    this.scheduleDevExtremeBannerDismiss();
  }

  /**
   * DevExtreme shows a trial banner (`<dx-license>`) on every grid init when no license key
   * is configured. The banner re-creates itself on DOM removal (anti-tampering), so it
   * reappears each time this component mounts. Auto-click the close button after a short delay
   * so devs without a local license key don't have to dismiss it manually each time.
   */
  private scheduleDevExtremeBannerDismiss(): void {
    if (this.bannerDismissTimer) clearTimeout(this.bannerDismissTimer);
    this.bannerDismissTimer = setTimeout(() => {
      const banner = document.querySelector('dx-license');
      if (banner instanceof HTMLElement) {
        const closeBtn = banner.lastElementChild;
        if (closeBtn instanceof HTMLElement) closeBtn.click();
      }
    }, 300);
  }

  /**
   * Apply external selection (from viewer or parent component)
   * Programmatically selects rows in DevExtreme grid
   */
  private applyExternalSelection(items: BOMItem[]): void {
    if (!this.dataGrid?.instance) {
      // Grid not ready yet, try again after a short delay
      setTimeout(() => this.applyExternalSelection(items), UI_TIMING.short);
      return;
    }

    const grid = this.dataGrid.instance;

    // Get current selection to avoid unnecessary updates
    const currentSelectedKeys = grid.getSelectedRowKeys();
    const newSelectedKeys = items.map((item) => item.id);

    // Check if selection actually changed
    const currentKeysSet = new Set(currentSelectedKeys);
    const newKeysSet = new Set(newSelectedKeys);
    const keysEqual =
      currentKeysSet.size === newKeysSet.size && [...currentKeysSet].every((key) => newKeysSet.has(key));

    if (keysEqual) {
      return;
    }

    // Set guard to prevent emitting selection events back to parent
    this.isApplyingExternalSelection = true;

    // Clear current selection
    grid.clearSelection();

    // Select new rows
    if (newSelectedKeys.length > 0) {
      grid.selectRows(newSelectedKeys, false); // false = replace selection
    }

    // Update local selectedItems signal to match
    this.selectedItems.set(items);
    this.selectionUpdateTrigger.update((v) => v + 1);

    // Reset guard after DevExtreme events settle
    setTimeout(() => {
      this.isApplyingExternalSelection = false;
    }, UI_TIMING.tiny);
  }

  /**
   * Emit current grid state to parent
   */
  private emitGridState(): void {
    const state: BOMGridFilterState = {
      searchTerm: this.searchTerm(),
      groupBy: this.groupBy(),
      filterCategory: this.filterCategory(),
      filterWorkPackage: this.filterWorkPackage(),
      filterSpool: this.filterSpool(),
      filterStatus: this.filterStatus(),
      sortColumn: this.sortColumn(),
      sortDirection: this.sortDirection(),
    };
    this.gridStateChanged.emit(state);
  }

  /**
   * Apply grid state from external source (BomStateService)
   */
  private applyGridState(state: BOMGridFilterState): void {
    this.isApplyingExternalState = true;

    try {
      if (state.searchTerm !== undefined) this.searchTerm.set(state.searchTerm);

      // Always apply groupBy, even if it's 'none' - this ensures grouping is cleared
      if (state.groupBy !== undefined) {
        this.groupBy.set(state.groupBy);

        // Always call applyGrouping to ensure visual state matches signal state
        // applyGrouping() handles 'none' by clearing grouping
        this.applyGrouping();
      }

      if (state.filterCategory !== undefined) this.filterCategory.set(state.filterCategory);
      if (state.filterWorkPackage !== undefined) this.filterWorkPackage.set(state.filterWorkPackage);
      if (state.filterSpool !== undefined) this.filterSpool.set(state.filterSpool);
      if (state.filterStatus !== undefined) this.filterStatus.set(state.filterStatus);
      if (state.sortColumn !== undefined) this.sortColumn.set(state.sortColumn);
      if (state.sortDirection !== undefined) this.sortDirection.set(state.sortDirection);

      // Apply DevExtreme sort if available
      if (this.dataGrid?.instance && state.sortColumn) {
        this.dataGrid.instance.columnOption(state.sortColumn, 'sortOrder', state.sortDirection);
      }
    } finally {
      // Small delay to ensure all signal updates have propagated
      setTimeout(() => {
        this.isApplyingExternalState = false;
      }, UI_TIMING.immediate);
    }
  }

  // Toggle toolbar collapsed state
  toggleToolbarCollapse(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    localStorage.setItem(STORAGE_KEYS.bomToolbarCollapsed, newState.toString());
  }

  // Event handlers
  onSearchChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.searchTerm.set(value);
    // State change will be emitted via effect in ngOnInit
  }

  onCategoryFilterChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) || 'all';
    this.filterCategory.set(value as BOMCategory | 'all');
    // State change will be emitted via effect in ngOnInit
  }

  onWorkPackageFilterChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) || 'all';
    this.filterWorkPackage.set(value);
    // State change will be emitted via effect in ngOnInit
  }

  onSpoolFilterChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) || 'all';
    this.filterSpool.set(value);
    // State change will be emitted via effect in ngOnInit
  }

  onStatusFilterChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) || 'all';
    this.filterStatus.set(value as BOMItemStatus | 'all');
    // State change will be emitted via effect in ngOnInit
  }

  onGroupByChange(event: CustomEvent<string> | Event): void {
    const value = (extractModusValue(event) || 'none') as 'none' | 'category' | 'workPackage' | 'spool' | 'assembly';
    this.groupBy.set(value);
    this.applyGrouping();
    // State change will be emitted via effect in ngOnInit
  }

  /**
   * Handle DevExtreme grid option changes (sorting, etc.)
   */
  onGridOptionChanged(e: GridOptionChangedEvent): void {
    if (e.name === 'sorting') {
      const sortInfo = e.value;
      if (Array.isArray(sortInfo) && sortInfo.length > 0) {
        // Take first sort column (DevExtreme supports multiple)
        const firstSort = sortInfo[0];
        this.sortColumn.set(firstSort.selector || null);
        this.sortDirection.set(firstSort.desc ? 'desc' : 'asc');
      } else {
        this.sortColumn.set(null);
        this.sortDirection.set('asc');
      }
      // State change will be emitted via effect in ngOnInit
    }
  }

  onAutoSelectToggle(): void {
    this.autoSelectToggled.emit(!this.autoSelectEnabled());
  }

  // Hover explanation handlers for "Link to 3D" toggle
  onLinkTo3DMouseEnter(): void {
    // Clear any existing timeout
    if (this.linkTo3DTooltipTimeout) {
      clearTimeout(this.linkTo3DTooltipTimeout);
    }

    // Show hover explanation after 2 seconds (2000ms) - similar to toolbar
    this.linkTo3DTooltipTimeout = setTimeout(() => {
      this.linkTo3DTooltipVisible.set(true);
    }, 2000);
  }

  onLinkTo3DMouseLeave(): void {
    // Clear timeout and hide hover explanation
    if (this.linkTo3DTooltipTimeout) {
      clearTimeout(this.linkTo3DTooltipTimeout);
      this.linkTo3DTooltipTimeout = null;
    }
    this.linkTo3DTooltipVisible.set(false);
  }

  ngOnDestroy(): void {
    if (this.linkTo3DTooltipTimeout) {
      clearTimeout(this.linkTo3DTooltipTimeout);
    }
    if (this.bannerDismissTimer) {
      clearTimeout(this.bannerDismissTimer);
    }
  }

  onDataLoadCountChange(event: CustomEvent<number | string> | Event): void {
    const value = extractModusNumberValue(event);
    this.dataLoadCountChanged.emit(value);
  }

  // Grid events
  onRowClick(e: GridRowClickEvent): void {
    const eventTarget = e.event?.target as HTMLElement;

    // Check if click is on checkbox (selection column)
    const isCheckboxClick = e.column && (e.column.dataField === '_selection' || e.column.type === 'selection');

    // Check if click is on expand/collapse column by checking the event target
    const isExpandClick =
      eventTarget?.closest('.dx-command-expand') !== null ||
      eventTarget?.closest('.dx-datagrid-group-opened') !== null ||
      eventTarget?.closest('.dx-datagrid-group-closed') !== null;

    // Check if click is directly on checkbox element
    const isDirectCheckboxClick =
      eventTarget?.closest('.dx-select-checkbox') !== null || eventTarget?.closest('.dx-checkbox') !== null;

    // Handle group row checkbox clicks
    if (e.rowType === 'group' && (isCheckboxClick || isDirectCheckboxClick)) {
      this.onGroupRowCheckboxClick({ row: e as GridVisibleRow, event: e.event });
      return;
    }

    // Let DevExtreme handle expand/collapse clicks naturally - don't interfere
    if (e.rowType === 'group' && isExpandClick) {
      return; // Let DevExtreme's built-in expand/collapse handle it
    }

    // Ignore clicks on selection column for data rows
    if (isCheckboxClick || isDirectCheckboxClick) {
      return;
    }

    // Handle group row clicks on other cells - toggle expand/collapse (only if not clicking checkbox or expand column)
    if (e.rowType === 'group') {
      if (e.isExpanded) {
        this.dataGrid.instance.collapseRow(e.key);
      } else {
        this.dataGrid.instance.expandRow(e.key);
      }
      return; // Don't emit itemSelected for group rows
    }

    // Handle data row clicks - emit selected item
    if (e.data) {
      this.itemSelected.emit(e.data);
    }
  }

  /** DevExtreme row keys may not be `===` comparable across sources (e.g. grouping). */
  private gridRowKeyEquals(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
      return a.every((v, i) => v === (b as unknown[])[i]);
    }
    return false;
  }

  /**
   * Map selected data-row keys to BOM items. Prefer grid row objects, then fall back to
   * `filteredItems()` so checkbox selection still resolves after paging / DataSource quirks
   * where `selectedRowsData` omits rows or `id` type does not match `key` strictly.
   */
  private resolveSelectedBomDataRows(keys: unknown[], rowDataCandidates: BOMItem[]): BOMItem[] {
    const byId = new Map(this.filteredItems().map((it) => [String(it.id), it]));
    const candidateList = [...rowDataCandidates];
    const seen = new Set<string>();
    const out: BOMItem[] = [];

    for (const key of keys) {
      const keyStr = String(key);
      const fromCandidate = candidateList.find((r) => r && String(r.id) === keyStr);
      const item = fromCandidate ?? byId.get(keyStr);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }

  onSelectionChanged(e: GridSelectionChangedEvent): void {
    if (!this.dataGrid?.instance) return;

    // Skip if this was triggered by external selection (prevent loop)
    if (this.isApplyingExternalSelection) {
      return;
    }

    const grid = this.dataGrid.instance;
    const selectedRowKeys = (grid.getSelectedRowKeys() as unknown[]) ?? e.selectedRowKeys ?? [];
    const mergedRowData = [
      ...((e.selectedRowsData as BOMItem[]) || []),
      ...((grid.getSelectedRowsData() as BOMItem[]) || []),
    ];
    const rowDataDedup = mergedRowData.filter(
      (row, idx, arr) => row && arr.findIndex((x) => x && String(x.id) === String(row.id)) === idx,
    );

    // Check if any group rows are selected - if so, convert to child selection
    const visibleRows = grid.getVisibleRows() as GridVisibleRow[];
    const groupRowsSelected: GridVisibleRow[] = [];
    const dataRowKeys: unknown[] = [];

    // Separate group rows from data rows
    selectedRowKeys.forEach((key) => {
      const row = visibleRows.find((r) => this.gridRowKeyEquals(r.key, key));
      if (row && row.rowType === 'group') {
        groupRowsSelected.push(row);
      } else {
        dataRowKeys.push(key);
      }
    });

    const dataRowsSelected = this.resolveSelectedBomDataRows(dataRowKeys, rowDataDedup);

    // If group rows are selected, select their children instead
    if (groupRowsSelected.length > 0) {
      const allChildKeys: unknown[] = [];

      groupRowsSelected.forEach((groupRow) => {
        const childKeys = this.getGroupChildrenKeys(groupRow.key, groupRow.groupIndex ?? 0);
        allChildKeys.push(...childKeys);
      });

      // Deselect group rows and select their children
      grid.deselectRows(groupRowsSelected.map((r) => r.key));
      if (allChildKeys.length > 0) {
        grid.selectRows(allChildKeys, true); // preserve existing selections
      }

      // Let DevExtreme emit the follow-up selectionChanged event for the child selection.
      // Avoid setTimeout-based synchronization; selectionChanged is the authoritative source.
      return;
    } else {
      // Normal selection - just data rows
      this.selectedItems.set(dataRowsSelected);
      this.selectionUpdateTrigger.update((v) => v + 1);
      this.itemsSelected.emit(dataRowsSelected);
    }

    // Update group checkbox states after selection changes
    this.updateAllGroupSelectionCheckboxes();
  }

  private updateAllGroupSelectionCheckboxes(): void {
    if (!this.dataGrid?.instance) return;

    const grid = this.dataGrid.instance;
    const visibleRows = grid.getVisibleRows() as GridVisibleRow[];
    const groupRows = visibleRows.filter((row) => row.rowType === 'group');

    groupRows.forEach((groupRow) => {
      // Get row element using the visibleRows array index (not groupRow.rowIndex)
      const visibleRowIndex = visibleRows.indexOf(groupRow);
      const rowElement = grid.getRowElement(visibleRowIndex);
      const element = Array.isArray(rowElement) ? rowElement[0] : rowElement;

      if (!element) return;

      const checkbox = element.querySelector('.dx-select-checkbox') as HTMLElement | null;
      if (!checkbox) return;

      this.updateGroupCheckboxState(checkbox, groupRow.key, groupRow.groupIndex ?? 0);
    });
  }

  // Check if a specific row is selected (reactive)
  isRowSelected(key: unknown): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    return this.dataGrid.instance.isRowSelected(key);
  }

  // Handle checkbox click for individual row
  onSelectionCheckboxClick(cell: { key: unknown }, event: CustomEvent<boolean | { checked?: boolean }>): void {
    if (!this.dataGrid?.instance) return;

    // Prevent row click event
    event.stopPropagation();

    const isChecked = typeof event.detail === 'boolean' ? event.detail : Boolean(event.detail?.checked);
    const rowKey = cell.key;

    // Use DevExtreme's selection API
    if (isChecked) {
      this.dataGrid.instance.selectRows([rowKey], false);
    } else {
      this.dataGrid.instance.deselectRows([rowKey]);
    }

    // Selection state can lag one microtask behind selectRows/deselectRows — resolve from keys + store.
    queueMicrotask(() => {
      if (!this.dataGrid?.instance) return;
      const grid = this.dataGrid.instance;
      const keys = (grid.getSelectedRowKeys() as unknown[]) ?? [];
      const candidates = (grid.getSelectedRowsData() as BOMItem[]) ?? [];
      const selectedRows = this.resolveSelectedBomDataRows(keys, candidates);
      this.selectedItems.set(selectedRows);
      this.selectionUpdateTrigger.update((v) => v + 1);
      this.itemsSelected.emit(selectedRows);
    });
  }

  // Check if all rows are selected (reactive)
  isAllSelected(): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    if (visibleRows.length === 0) return false;

    const visibleDataRows = visibleRows.filter((row) => row.rowType === 'data');
    if (visibleDataRows.length === 0) return false;

    // Check if all visible data rows are selected
    return visibleDataRows.every((row) => this.dataGrid.instance.isRowSelected(row.key));
  }

  // Check if selection is indeterminate (some but not all selected) (reactive)
  isIndeterminate(): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    const visibleDataRows = visibleRows.filter((row) => row.rowType === 'data');

    if (visibleDataRows.length === 0) return false;

    const selectedCount = visibleDataRows.filter((row) => this.dataGrid.instance.isRowSelected(row.key)).length;

    return selectedCount > 0 && selectedCount < visibleDataRows.length;
  }

  // Handle select all checkbox click
  onSelectAllClick(event: CustomEvent): void {
    if (!this.dataGrid?.instance) return;

    // Prevent default behavior
    event.stopPropagation();

    const isChecked = event.detail?.checked ?? false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    const visibleDataRows = visibleRows.filter((row) => row.rowType === 'data');
    const rowKeys = visibleDataRows.map((row) => row.key);

    if (isChecked) {
      // Select all visible rows
      this.dataGrid.instance.selectRows(rowKeys, false);
    } else {
      // Deselect all visible rows
      this.dataGrid.instance.deselectRows(rowKeys);
    }

    queueMicrotask(() => {
      if (!this.dataGrid?.instance) return;
      const grid = this.dataGrid.instance;
      const keys = (grid.getSelectedRowKeys() as unknown[]) ?? [];
      const candidates = (grid.getSelectedRowsData() as BOMItem[]) ?? [];
      const selectedRows = this.resolveSelectedBomDataRows(keys, candidates);
      this.selectedItems.set(selectedRows);
      this.selectionUpdateTrigger.update((v) => v + 1);
      this.itemsSelected.emit(selectedRows);
    });
  }

  onRowPrepared(e: RowPreparedEvent): void {
    if (e.rowType === 'group') {
      // DevExtreme handles expand/collapse functionality automatically
      // We just need to ensure the icons are styled correctly (done in CSS)

      // Ensure checkbox exists in group row selection column
      const selectCell = e.rowElement.querySelector('td.dx-command-select');
      if (selectCell && this.dataGrid?.instance) {
        // Check if checkbox already exists
        let checkbox = selectCell.querySelector('.dx-select-checkbox');

        // If no checkbox exists, create one manually
        if (!checkbox) {
          // Create the checkbox structure that DevExtreme uses
          checkbox = document.createElement('div');
          checkbox.className = 'dx-select-checkbox dx-checkbox';

          const checkboxIcon = document.createElement('span');
          checkboxIcon.className = 'dx-checkbox-icon';
          checkbox.appendChild(checkboxIcon);

          selectCell.appendChild(checkbox);

          // Attach click handler
          checkbox.addEventListener('click', (event) => {
            event.stopPropagation(); // Prevent row click
            this.onGroupRowCheckboxClick({
              row: {
                rowType: 'group',
                key: e.key,
                groupIndex: e.groupIndex ?? 0,
              },
              event: event,
            });
          });
        }

        // Update checkbox state
        this.updateGroupCheckboxState(checkbox as HTMLElement, e.key, e.groupIndex ?? 0);
      }
    }
  }

  exportToCSV(): void {
    this.exportRequested.emit('csv');
  }

  exportToExcel(): void {
    this.exportRequested.emit('excel');
  }

  createAssembly(): void {
    const selected = this.selectedItems();
    if (selected.length > 0) {
      this.createAssemblyRequested.emit(selected);
    }
  }

  createWorkPackage(): void {
    const selected = this.selectedItems();
    if (selected.length > 0) {
      this.createWorkPackageRequested.emit(selected);
    }
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.filterCategory.set('all');
    this.filterWorkPackage.set('all');
    this.filterSpool.set('all');
    this.filterStatus.set('all');
    this.groupBy.set('none');

    if (this.dataGrid?.instance) {
      this.dataGrid.instance.clearFilter();
      this.dataGrid.instance.clearGrouping();
    }
  }

  // Toggle column chooser
  toggleColumnChooser(): void {
    if (this.dataGrid?.instance) {
      this.dataGrid.instance.showColumnChooser();

      // Add close button after a small delay to ensure DOM is ready
      setTimeout(() => this.addCloseButtonToColumnChooser(), UI_TIMING.medium);
    }
  }

  // Hide column chooser
  hideColumnChooser(): void {
    if (this.dataGrid?.instance) {
      this.dataGrid.instance.hideColumnChooser();
    }
  }

  // Add close button to column chooser
  // Replace DevExtreme close icon with Modus icon
  private addCloseButtonToColumnChooser(): void {
    // Try multiple times with different selectors
    const tryReplaceIcon = (attempt: number = 0) => {
      if (attempt > 5) return; // Max 5 attempts

      // Find the column chooser popup
      const popup =
        document.querySelector('.dx-popup-wrapper.dx-datagrid-column-chooser-mode-drag') ||
        document.querySelector('.dx-overlay-wrapper.dx-popup-wrapper');

      if (!popup) {
        setTimeout(() => tryReplaceIcon(attempt + 1), UI_TIMING.tiny);
        return;
      }

      // Try multiple selectors for the close icon
      let closeIcon = popup.querySelector('.dx-icon-close') as HTMLElement;
      if (!closeIcon) {
        closeIcon = popup.querySelector('.dx-icon.dx-icon-close') as HTMLElement;
      }
      if (!closeIcon) {
        closeIcon = popup.querySelector('.dx-closebutton .dx-icon') as HTMLElement;
      }
      if (!closeIcon) {
        closeIcon = popup.querySelector('.dx-button-content .dx-icon') as HTMLElement;
      }

      if (!closeIcon) {
        setTimeout(() => tryReplaceIcon(attempt + 1), UI_TIMING.tiny);
        return;
      }

      // Replace with Modus icon
      closeIcon.className = 'modus-icons';
      closeIcon.textContent = 'close';
      closeIcon.style.fontSize = '20px';
      closeIcon.style.color = 'var(--modus-wc-color-base-content-secondary, #6a6e79)';
      closeIcon.style.display = 'inline-block';
      closeIcon.style.lineHeight = '1';
    };

    tryReplaceIcon();
  }

  // Grouping
  private applyGrouping(): void {
    if (!this.dataGrid?.instance) return;

    const grid = this.dataGrid.instance;
    grid.clearGrouping();

    const groupByField = this.groupBy();
    if (groupByField === 'none') return;

    const fieldMapping: Record<string, string> = {
      category: 'category',
      workPackage: 'workPackageName',
      spool: 'spoolName',
      assembly: 'assemblyName',
    };

    const dataField = fieldMapping[groupByField];

    if (dataField) {
      grid.columnOption(dataField, 'groupIndex', 0);
    }

    // Add close buttons to group panel items after a small delay
    setTimeout(() => this.addCloseButtonsToGroupPanelItems(), UI_TIMING.short);
  }

  /**
   * Add close buttons to group panel items to allow removing from grouping
   */
  private addCloseButtonsToGroupPanelItems(): void {
    const groupPanelItems = document.querySelectorAll('.dx-group-panel-item');

    groupPanelItems.forEach((item: Element) => {
      // Check if close button already exists
      if (item.querySelector('.group-panel-close-btn')) {
        return;
      }

      // Create close button
      const closeBtn = document.createElement('span');
      closeBtn.className = 'group-panel-close-btn modus-icons';
      closeBtn.textContent = 'close';
      closeBtn.title = 'Remove from grouping';
      closeBtn.style.cssText = `
        margin-left: 6px;
        cursor: pointer;
        font-size: 12px;
        opacity: 0.7;
        transition: opacity 0.15s;
        vertical-align: middle;
      `;

      // Hover effect
      closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.opacity = '1';
      });
      closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.opacity = '0.7';
      });

      // Click handler to remove grouping
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();

        // Get the column name from the group panel item
        const columnName = item.textContent?.replace('close', '').trim();

        // Clear grouping
        if (this.dataGrid?.instance) {
          this.dataGrid.instance.clearGrouping();
          this.groupBy.set('none');

          // Emit state change
          this.emitGridState();
        }
      });

      item.appendChild(closeBtn);
    });
  }

  /**
   * Called when grid content is ready - add close buttons to group panel items
   */
  // #region agent log
  private _contentReadySeq = 0;
  private _contentReadyT0 = 0;
  // #endregion

  private _dimensionsUpdated = false;

  onContentReady(_e: unknown): void {
    // #region agent log
    if (this._contentReadySeq === 0) this._contentReadyT0 = performance.now();
    this._contentReadySeq++;
    fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-grid.component.ts:onContentReady',message:'Grid onContentReady fired',data:{seq:this._contentReadySeq,elapsedSinceFirstMs:performance.now()-this._contentReadyT0},timestamp:Date.now(),hypothesisId:'B1'})}).catch(()=>{});
    if (this._contentReadySeq === 1) {
      try {
        const pagerEl = (document.querySelector('.dx-pager') || document.querySelector('[class*="pager"]')) as HTMLElement | null;
        const btns = pagerEl ? pagerEl.querySelectorAll('button, [role="button"], .dx-button, [class*="navigate"], [class*="prev"], [class*="next"]') : [];
        const btnInfo = Array.from(btns).map((b) => { const el = b as HTMLElement; return {tag: el.tagName, cls: el.className?.toString().substring(0, 300), ariaLabel: el.getAttribute('aria-label'), inner: el.innerHTML?.substring(0, 200)}; });
        const rowsView = document.querySelector('.dx-datagrid-rowsview') as HTMLElement;
        const gridEl = document.querySelector('.dx-datagrid') as HTMLElement;
        const gridWrapper = document.querySelector('.grid-wrapper') as HTMLElement;
        const pagerWrapper = document.querySelector('.dx-datagrid-pager') as HTMLElement;
        fetch('http://127.0.0.1:7242/ingest/b996a4f4-2fb1-4f10-849a-1408a8993f8a',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'25fab8'},body:JSON.stringify({sessionId:'25fab8',location:'bom-grid.component.ts:onContentReady:layout',message:'Grid layout dimensions',data:{
          pagerClass:pagerEl?.className?.toString().substring(0,200),btnCount:btns.length,btns:btnInfo,
          gridWrapper:{h:gridWrapper?.offsetHeight,scrollH:gridWrapper?.scrollHeight,style:gridWrapper?.getAttribute('style')?.substring(0,200),computedH:gridWrapper?getComputedStyle(gridWrapper).height:'N/A',computedOverflow:gridWrapper?getComputedStyle(gridWrapper).overflow:'N/A'},
          grid:{h:gridEl?.offsetHeight,scrollH:gridEl?.scrollHeight,style:gridEl?.getAttribute('style')?.substring(0,200),computedDisplay:gridEl?getComputedStyle(gridEl).display:'N/A',computedH:gridEl?getComputedStyle(gridEl).height:'N/A'},
          rowsView:{h:rowsView?.offsetHeight,scrollH:rowsView?.scrollHeight,style:rowsView?.getAttribute('style')?.substring(0,200),computedH:rowsView?getComputedStyle(rowsView).height:'N/A',computedOverflow:rowsView?getComputedStyle(rowsView).overflowY:'N/A',computedFlex:rowsView?getComputedStyle(rowsView).flex:'N/A'},
          pager:{h:pagerEl?.offsetHeight,rect:pagerEl?.getBoundingClientRect()},
          pagerWrap:{h:pagerWrapper?.offsetHeight,style:pagerWrapper?.getAttribute('style')?.substring(0,200)}
        },timestamp:Date.now(),hypothesisId:'P2'})}).catch(()=>{});
      } catch(_e2) { /* ignore */ }
    }
    // #endregion

    // Force DevExtreme to recalculate its layout after our flex CSS kicks in.
    // Without this, the pager is rendered off-screen on the first paint.
    if (!this._dimensionsUpdated && this.dataGrid?.instance) {
      this._dimensionsUpdated = true;
      requestAnimationFrame(() => this.dataGrid?.instance?.updateDimensions());
    }

    // Add close buttons to any existing group panel items
    setTimeout(() => this.addCloseButtonsToGroupPanelItems(), UI_TIMING.tiny);
  }

  // Get all child row keys for a group
  getGroupChildrenKeys(groupKey: unknown, groupIndex: number): unknown[] {
    if (!this.dataGrid?.instance) return [];

    const grid = this.dataGrid.instance;

    // ALWAYS use dataSource approach to get ALL children, regardless of expand/collapse state or scroll position.
    // getVisibleRows() only returns rows in the viewport, so it misses scrolled-out children.
    const columns = grid.getVisibleColumns() as GridColumnLike[];
    const groupedColumns = columns
      .filter((col) => (col.groupIndex ?? -1) >= 0)
      .sort((col1, col2) => (col1.groupIndex ?? -1) - (col2.groupIndex ?? -1));

    if (groupedColumns.length <= groupIndex) {
      return [];
    }

    const groupColumn = groupedColumns[groupIndex];
    const groupField = groupColumn?.selector || groupColumn?.dataField;

    if (!groupField) {
      return [];
    }

    // IMPORTANT: `grid.getDataSource().items()` can return grouped nodes when grouping is enabled.
    // Our grid uses the flat filtered list (`filteredItems` / `bomGridDataSource`), so use it
    // to reliably find ALL children regardless of scroll position or expand/collapse state.
    const allItems: BOMItem[] = this.filteredItems();

    // Filter items that match the group key.
    //
    // DevExtreme group keys can be arrays representing the full group path,
    // e.g. ["Work Package A", "Spool 1"] for nested grouping.
    // We need to match the item against the group path up to `groupIndex`.
    const groupKeyPath = Array.isArray(groupKey) ? groupKey : [groupKey];

    const matchingItems = allItems.filter((item) => {
      for (let level = 0; level <= groupIndex; level++) {
        const expectedValue = groupKeyPath[level];
        const levelColumn = groupedColumns[level];
        const levelField = levelColumn?.selector || levelColumn?.dataField;

        if (!levelField) return false;

        const itemValue =
          typeof levelField === 'function'
            ? levelField(item)
            : typeof levelField === 'string'
              ? (item as unknown as Record<string, unknown>)[levelField]
              : undefined;
        if (JSON.stringify(itemValue) !== JSON.stringify(expectedValue)) return false;
      }

      return true;
    });

    const keys = matchingItems.map((item) => grid.keyOf(item));

    return keys;
  }

  // Handle group row checkbox click - select/deselect all children
  onGroupRowCheckboxClick(e: GroupRowCheckboxEvent): void {
    if (!this.dataGrid?.instance) return;

    // Prevent row click event
    if (e.event) {
      e.event.stopPropagation();
      e.event.preventDefault();
    }

    const grid = this.dataGrid.instance;
    const row = e.row;

    // Only handle group rows
    if (row.rowType !== 'group') return;

    const groupKey = row.key;
    const groupIndex = row.groupIndex ?? 0;

    // Get all child keys for this group
    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);

    if (childKeys.length === 0) return;

    // Check if group is currently selected (all children selected)
    const isCurrentlySelected = this.isGroupFullySelected(groupKey, groupIndex);

    if (isCurrentlySelected) {
      // Deselect all children
      grid.deselectRows(childKeys);
    } else {
      // Select all children - use preserve=true to add to existing selection instead of replacing
      grid.selectRows(childKeys, true); // preserve=true: add to existing selection
    }

    // Don't update state here - let onSelectionChanged handle it.
    // DevExtreme will emit onSelectionChanged after selectRows/deselectRows,
    // and that handler will update selectedItems and call updateAllGroupSelectionCheckboxes.
    // This avoids race conditions where getSelectedRowsData() is called before DevExtreme updates its state.
  }

  // Helper method to update group checkbox state
  private updateGroupCheckboxState(checkbox: HTMLElement, groupKey: unknown, groupIndex: number): void {
    const isFullySelected = this.isGroupFullySelected(groupKey, groupIndex);
    const isPartiallySelected = this.isGroupPartiallySelected(groupKey, groupIndex);

    // Update checkbox classes to reflect state
    if (isFullySelected) {
      checkbox.classList.add('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
    } else if (isPartiallySelected) {
      checkbox.classList.add('dx-checkbox-indeterminate');
      checkbox.classList.remove('dx-checkbox-checked');
    } else {
      checkbox.classList.remove('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
    }

    // Force a reflow to ensure CSS is applied
    void checkbox.offsetHeight;
  }

  // Check if all children in a group are selected
  isGroupFullySelected(groupKey: unknown, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) return false;

    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) return false;

    const grid = this.dataGrid.instance;
    return childKeys.every((key) => grid.isRowSelected(key));
  }

  // Check if some (but not all) children in a group are selected
  isGroupPartiallySelected(groupKey: unknown, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) return false;

    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) return false;

    const grid = this.dataGrid.instance;
    const selectedCount = childKeys.filter((key) => grid.isRowSelected(key)).length;

    return selectedCount > 0 && selectedCount < childKeys.length;
  }

  // Status badge color (legacy - keeping for reference)
  getStatusColor(status: BOMItemStatus | undefined): string {
    if (!status) return '#6a6e79';
    const colors: Partial<Record<BOMItemStatus, string>> = {
      pending: '#6a6e79',
      validated: '#0063a3',
      approved: '#1e8e3e',
      fabricated: '#e49325',
      shipped: '#8e44ad',
      installed: '#27ae60',
      'Draft': '#6a6e79',
      'Ready': '#0063a3',
      'In Progress': '#e49325',
      'At Risk': '#e74c3c',
      'Complete': '#1e8e3e',
      'Hold': '#8e44ad',
    };
    return colors[status] || '#6a6e79';
  }

  // Status badge Modus color mapping
  getStatusBadgeColor(status: BOMItemStatus | undefined): string {
    if (!status) return 'tertiary';
    const colorMap: Partial<Record<BOMItemStatus, string>> = {
      pending: 'tertiary',
      validated: 'primary',
      approved: 'success',
      fabricated: 'warning',
      shipped: 'secondary',
      installed: 'success',
      'Draft': 'tertiary',
      'Ready': 'primary',
      'In Progress': 'warning',
      'At Risk': 'danger',
      'Complete': 'success',
      'Hold': 'secondary',
    };
    return colorMap[status] || 'tertiary';
  }

  // Category icon
  getCategoryIcon(category: BOMCategory): string {
    const icons: Record<string, string> = {
      Pipe: 'horizontal_rule',
      Fitting: 'settings',
      Valve: 'tune',
      Flange: 'radio_button_unchecked',
      Support: 'support',
      'Structural Column': 'view_column',
      'Structural Framing': 'crop_square',
      'Structural Connection': 'link',
      Plate: 'crop_landscape',
      Fastener: 'push_pin',
    };
    return icons[category] || 'category';
  }

  // Group totals formatting
  formatGroupQuantity = (e: { value?: number }): string => {
    const value = e.value ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  formatGroupWeight = (e: { value?: number }): string => {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  };

  formatGroupCount = (e: { value?: number }): string => {
    const value = e.value ?? 0;
    return `(${value.toLocaleString('en-US')})`;
  };

  // Format helpers
  formatWeight(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatCurrency(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  // Get material from properties
  getMaterial(rowData: BOMItem): string {
    return (rowData.properties?.['material'] as string) || '-';
  }

  // Helper: Get work package name by ID
  getWorkPackageName(id: string): string {
    const wp = this.workPackages().find((w) => w.id === id);
    return wp?.name || id;
  }

  // Helper: Get spool/assembly name by ID
  getSpoolName(id: string): string {
    const spool = this.spools().find((s) => s.id === id);
    return spool?.name || id;
  }
}
