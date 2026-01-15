import { Component, Input, Output, EventEmitter, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { ModusWcButtonComponent, ModusWcSelectComponent, ModusWcCheckboxComponent, ModusWcBadgeComponent, ModusWcTextInputComponent, ModusWcSwitchComponent, ModusWcAccordionComponent, ModusWcCollapseComponent, ModusWcChipComponent } from '@hcworkspace/fabui-design/ui-components';
import { BOMItem, BOMCategory, BOMItemStatus, BOMSummary, BOMFilterState, WorkPackage, Spool, MaterialTotalBySize } from '../bom.models';

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcCheckboxComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    ModusWcSwitchComponent,
    ModusWcAccordionComponent,
    ModusWcCollapseComponent,
    ModusWcChipComponent,
  ],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
})
export class BomGridComponent implements OnInit {
  @ViewChild(DxDataGridComponent) dataGrid!: DxDataGridComponent;
  
  // Inputs
  @Input() set items(value: BOMItem[]) {
    this._items.set(value);
  }
  @Input() workPackages: WorkPackage[] = [];
  @Input() spools: Spool[] = [];
  @Input() loading = false;
  @Input() autoSelectEnabled = true;
  @Input() itemCount = 1000; // Current data load size
  
  // Outputs
  @Output() itemSelected = new EventEmitter<BOMItem>();
  @Output() itemsSelected = new EventEmitter<BOMItem[]>();
  @Output() autoSelectToggled = new EventEmitter<boolean>();
  @Output() exportRequested = new EventEmitter<'csv' | 'excel'>();
  @Output() createAssemblyRequested = new EventEmitter<BOMItem[]>();
  @Output() createWorkPackageRequested = new EventEmitter<BOMItem[]>();
  @Output() dataLoadCountChanged = new EventEmitter<number>();
  @Output() importRequested = new EventEmitter<void>();
  
  // State
  private _items = signal<BOMItem[]>([]);
  selectedItems = signal<BOMItem[]>([]);
  searchTerm = signal('');
  groupBy = signal<'none' | 'category' | 'workPackage' | 'spool' | 'assembly'>('none');
  filterCategory = signal<BOMCategory | 'all'>('all');
  filterWorkPackage = signal<string>('all');
  filterSpool = signal<string>('all');
  filterStatus = signal<BOMItemStatus | 'all'>('all');
  toolbarCollapsed = signal<boolean>(false);
  
  // Selection state for reactivity
  selectionUpdateTrigger = signal<number>(0);
  
  // Grid configuration
  pageSize = 50;
  allowedPageSizes = [25, 50, 100, 250, 500];
  
  // Column visibility
  visibleColumns = signal<Set<string>>(new Set([
    'partNumber', 'name', 'category', 'quantity', 'size', 
    'length', 'weight', 'totalWeight', 'workPackageName', 'status'
  ]));
  
  // Category options
  categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'Pipe', label: 'Pipe' },
    { value: 'Fitting', label: 'Fitting' },
    { value: 'Valve', label: 'Valve' },
    { value: 'Flange', label: 'Flange' },
    { value: 'Support', label: 'Support' },
    { value: 'Structural Column', label: 'Structural Column' },
    { value: 'Structural Framing', label: 'Structural Framing' },
    { value: 'Structural Connection', label: 'Structural Connection' },
    { value: 'Plate', label: 'Plate' },
    { value: 'Fastener', label: 'Fastener' },
  ];
  
  // Status options
  statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'validated', label: 'Validated' },
    { value: 'approved', label: 'Approved' },
    { value: 'fabricated', label: 'Fabricated' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'installed', label: 'Installed' },
  ];
  
  // Group options
  groupOptions = [
    { value: 'none', label: 'No Grouping' },
    { value: 'category', label: 'Category' },
    { value: 'workPackage', label: 'Work Package' },
    { value: 'spool', label: 'Assembly' },
    { value: 'assembly', label: 'Sub-Assembly' },
  ];
  
  // Load size options
  loadSizeOptions = [
    { value: '100', label: 'Loading: 100 items' },
    { value: '500', label: 'Loading: 500 items' },
    { value: '1000', label: 'Loading: 1,000 items' },
    { value: '2000', label: 'Loading: 2,000 items' },
    { value: '5000', label: 'Loading: 5,000 items' },
    { value: '10000', label: 'Loading: 10,000 items' },
  ];
  
  // Computed: Filtered items
  filteredItems = computed(() => {
    let result = this._items();
    
    // Search filter
    const search = this.searchTerm().toLowerCase();
    if (search) {
      result = result.filter(item =>
        item.partNumber.toLowerCase().includes(search) ||
        item.name.toLowerCase().includes(search) ||
        item.familyName.toLowerCase().includes(search) ||
        (item.workPackageName?.toLowerCase().includes(search)) ||
        (item.spoolName?.toLowerCase().includes(search)) ||
        (item.properties['material']?.toString().toLowerCase().includes(search))
      );
    }
    
    // Category filter
    const category = this.filterCategory();
    if (category !== 'all') {
      result = result.filter(item => item.category === category);
    }
    
    // Work Package filter
    const wp = this.filterWorkPackage();
    if (wp !== 'all') {
      result = result.filter(item => item.workPackageId === wp);
    }
    
    // Spool filter
    const spool = this.filterSpool();
    if (spool !== 'all') {
      result = result.filter(item => item.spoolId === spool);
    }
    
    // Status filter
    const status = this.filterStatus();
    if (status !== 'all') {
      result = result.filter(item => item.status === status);
    }
    
    return result;
  });
  
  // Computed: Summary statistics
  summary = computed<BOMSummary>(() => {
    const items = this.filteredItems();
    const categoryCounts = {} as Record<BOMCategory, number>;
    const statusCounts = {} as Record<BOMItemStatus, number>;
    const workPackageCounts = {} as Record<string, number>;
    
    let totalQuantity = 0;
    let totalWeight = 0;
    let totalCost = 0;
    
    // Calculate material totals grouped by size, category, and material spec
    const materialGroups = new Map<string, MaterialTotalBySize>();
    
    items.forEach(item => {
      totalQuantity += item.quantity;
      totalWeight += item.totalWeight || 0;
      totalCost += item.totalCost || 0;
      
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      if (item.workPackageName) {
        workPackageCounts[item.workPackageName] = (workPackageCounts[item.workPackageName] || 0) + 1;
      }
      
      // Group by size, category, and material spec for procurement reporting
      if (item.size && item.length && ['Pipe', 'Ductwork'].includes(item.category)) {
        const materialSpec = item.materialSpecification || item.properties['material'] as string || 'Unknown';
        const groupKey = `${item.size}|${item.category}|${materialSpec}`;
        
        if (!materialGroups.has(groupKey)) {
          // Determine standard length based on material/size (typical pipe lengths: 20' or 21')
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
        
        // Calculate full-length pieces needed
        if (group.standardLength) {
          group.fullLengths = Math.ceil(group.totalLength / group.standardLength);
        }
      }
    });
    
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
  });
  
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
    ...this.workPackages.map(wp => ({ value: wp.id, label: wp.name }))
  ]);
  
  // Assembly options (computed from input - internally still called spools for data compatibility)
  spoolOptions = computed(() => [
    { value: 'all', label: 'All Assemblies' },
    ...this.spools.map(sp => ({ value: sp.id, label: sp.name }))
  ]);
  
  // Check if any filters are active
  hasActiveFilters = computed(() => {
    return this.searchTerm() !== '' ||
           this.filterCategory() !== 'all' ||
           this.filterWorkPackage() !== 'all' ||
           this.filterSpool() !== 'all' ||
           this.filterStatus() !== 'all';
  });
  
  ngOnInit(): void {
    // Load toolbar collapsed state from localStorage
    const saved = localStorage.getItem('bom-toolbar-collapsed');
    if (saved !== null) {
      this.toolbarCollapsed.set(saved === 'true');
    }
  }
  
  // Toggle toolbar collapsed state
  toggleToolbarCollapse(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    localStorage.setItem('bom-toolbar-collapsed', newState.toString());
  }
  
  // Event handlers
  onSearchChange(event: any): void {
    const value = event.detail?.value ?? event.detail ?? event.target?.value ?? '';
    this.searchTerm.set(value);
  }
  
  onCategoryFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? 'all';
    this.filterCategory.set(value as BOMCategory | 'all');
  }
  
  onWorkPackageFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? 'all';
    this.filterWorkPackage.set(value);
  }
  
  onSpoolFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? 'all';
    this.filterSpool.set(value);
  }
  
  onStatusFilterChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? 'all';
    this.filterStatus.set(value as BOMItemStatus | 'all');
  }
  
  onGroupByChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value ?? 'none';
    this.groupBy.set(value);
    this.applyGrouping();
  }
  
  onAutoSelectToggle(event?: any): void {
    const checked = event?.detail?.checked ?? event?.target?.checked ?? !this.autoSelectEnabled;
    this.autoSelectEnabled = checked; // Update local state
    this.autoSelectToggled.emit(checked);
  }
  
  onDataLoadCountChange(event: any): void {
    const value = event.detail?.value ?? event.detail?.target?.value ?? event.target?.value;
    this.dataLoadCountChanged.emit(+value);
  }
  
  // Grid events
  onRowClick(e: any): void {
    // #region agent log
    const eventTarget = e.event?.target as HTMLElement;
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:344',message:'onRowClick entry',data:{rowType:e.rowType,isCheckboxClick:!!(e.column && (e.column.dataField === '_selection' || e.column.type === 'selection')),targetTag:eventTarget?.tagName,targetClasses:eventTarget?.className,isCheckboxElement:eventTarget?.closest('.dx-select-checkbox') !== null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    
    // Check if click is on checkbox (selection column)
    const isCheckboxClick = e.column && (e.column.dataField === '_selection' || e.column.type === 'selection');
    
    // Check if click is on expand/collapse column by checking the event target
    const isExpandClick = eventTarget?.closest('.dx-command-expand') !== null || 
                          eventTarget?.closest('.dx-datagrid-group-opened') !== null ||
                          eventTarget?.closest('.dx-datagrid-group-closed') !== null;
    
    // Check if click is directly on checkbox element
    const isDirectCheckboxClick = eventTarget?.closest('.dx-select-checkbox') !== null ||
                                  eventTarget?.closest('.dx-checkbox') !== null;
    
    // Handle group row checkbox clicks
    if (e.rowType === 'group' && (isCheckboxClick || isDirectCheckboxClick)) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:355',message:'group row checkbox click detected',data:{key:e.key},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      
      this.onGroupRowCheckboxClick({ row: e, event: e.event });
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
  
  onSelectionChanged(e: any): void {
    if (!this.dataGrid?.instance) return;
    
    const grid = this.dataGrid.instance;
    const selectedRowKeys = e.selectedRowKeys || [];
    const selectedRowsData = e.selectedRowsData || [];

    // #region agent log
    // Hypothesis A/B/C: selectionChanged may not include expected keys/data (or may be group keys only)
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:404',message:'onSelectionChanged entry',data:{selectedRowKeysType:selectedRowKeys?.[0] ? typeof selectedRowKeys[0] : null,selectedRowKeysLen:selectedRowKeys.length,selectedRowKeysSample:selectedRowKeys.slice?.(0,5) ?? null,selectedRowsDataLen:selectedRowsData.length,selectedRowsDataIdSample:(selectedRowsData as any[])?.slice?.(0,5)?.map(r=>r?.id) ?? null,keyExpr:grid.option?.('keyExpr') ?? null},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // #region agent log
    // Hypothesis G: header checkbox indeterminate state uses different DOM/class pattern so our ::before styles don't match.
    try {
      const rootEl = grid.element?.() as HTMLElement | undefined;
      const headerCheckbox = rootEl?.querySelector?.('.dx-datagrid-headers td.dx-command-select .dx-select-checkbox, .dx-datagrid-headers td.dx-command-select .dx-checkbox') as HTMLElement | null;
      const headerIcon = headerCheckbox?.querySelector?.('.dx-checkbox-icon') as HTMLElement | null;
      const headerBefore = headerIcon ? window.getComputedStyle(headerIcon, '::before') : null;
      const headerIconStyles = headerIcon ? window.getComputedStyle(headerIcon) : null;
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:408',message:'header checkbox computed styles',data:{selectedRowKeysLen:selectedRowKeys.length,hasHeaderCheckbox:!!headerCheckbox,headerCheckboxClasses:headerCheckbox?.className ?? null,headerIconClasses:headerIcon?.className ?? null,headerHasIndeterminate:headerCheckbox?.classList.contains('dx-checkbox-indeterminate') ?? null,headerHasChecked:headerCheckbox?.classList.contains('dx-checkbox-checked') ?? null,beforeContent:headerBefore?.content ?? null,beforeDisplay:headerBefore?.display ?? null,beforeFontFamily:headerBefore?.fontFamily ?? null,beforeFontSize:headerBefore?.fontSize ?? null},timestamp:Date.now(),sessionId:'debug-session',runId:'header-checkbox-debug',hypothesisId:'G'})}).catch(()=>{});

      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:409',message:'header checkbox visual styles',data:{hasHeaderCheckbox:!!headerCheckbox,hasIcon:!!headerIcon,iconBg:headerIconStyles?.backgroundColor ?? null,iconBorderTop:headerIconStyles?.borderTopColor ?? null,iconBorderLeft:headerIconStyles?.borderLeftColor ?? null,iconOpacity:headerIconStyles?.opacity ?? null,iconVisibility:headerIconStyles?.visibility ?? null,beforeColor:headerBefore?.color ?? null,beforeOpacity:headerBefore?.opacity ?? null,beforeVisibility:headerBefore?.visibility ?? null},timestamp:Date.now(),sessionId:'debug-session',runId:'header-checkbox-debug',hypothesisId:'G'})}).catch(()=>{});
    } catch {
      // swallow
    }
    // #endregion
    
    // Check if any group rows are selected - if so, convert to child selection
    const visibleRows = grid.getVisibleRows();
    const groupRowsSelected: any[] = [];
    const dataRowsSelected: BOMItem[] = [];
    
    // Separate group rows from data rows
    selectedRowKeys.forEach((key: any) => {
      const row = visibleRows.find(r => r.key === key);
      if (row && row.rowType === 'group') {
        groupRowsSelected.push(row);
      } else {
        const dataRow = selectedRowsData.find((r: BOMItem) => r.id === key);
        if (dataRow) {
          dataRowsSelected.push(dataRow);
        }
      }
    });
    
    // If group rows are selected, select their children instead
    if (groupRowsSelected.length > 0) {
      const allChildKeys: any[] = [];
      
      groupRowsSelected.forEach(groupRow => {
        const childKeys = this.getGroupChildrenKeys(groupRow.key, groupRow.groupIndex ?? 0);
        allChildKeys.push(...childKeys);
      });

      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:433',message:'onSelectionChanged converting group selection',data:{groupRowsSelectedCount:groupRowsSelected.length,firstGroupKey:groupRowsSelected[0]?.key,childKeysCount:allChildKeys.length,childKeysSample:allChildKeys.slice(0,5)},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      
      // Deselect group rows and select their children
      grid.deselectRows(groupRowsSelected.map(r => r.key));
      if (allChildKeys.length > 0) {
        grid.selectRows(allChildKeys, true); // preserve existing selections
      }

      // Let DevExtreme emit the follow-up selectionChanged event for the child selection.
      // Avoid setTimeout-based synchronization; selectionChanged is the authoritative source.
      return;
    } else {
      // Normal selection - just data rows
      this.selectedItems.set(dataRowsSelected);
      this.selectionUpdateTrigger.update(v => v + 1);
      this.itemsSelected.emit(dataRowsSelected);
    }

    // #region agent log
    // Hypothesis F: data-row checkbox DOM / computed ::before differs from group-row checkbox and our CSS isn't applied (or is offset)
    try {
      const firstSelectedKey = selectedRowKeys?.[0];
      if (firstSelectedKey) {
        const rowIndex = grid.getRowIndexByKey(firstSelectedKey);
        const rowElement = rowIndex >= 0 ? grid.getRowElement(rowIndex) : null;
        const rowEl = Array.isArray(rowElement) ? rowElement[0] : rowElement;
        const checkboxEl = rowEl?.querySelector?.('td.dx-command-select .dx-select-checkbox') as HTMLElement | null;
        const iconEl = checkboxEl?.querySelector?.('.dx-checkbox-icon') as HTMLElement | null;

        const iconRect = iconEl?.getBoundingClientRect?.();
        const beforeStyles = iconEl ? window.getComputedStyle(iconEl, '::before') : null;

        // Measure glyph optical center using a temporary element in the same 18x18 box
        let glyphDelta: { dx: number; dy: number; glyphW: number; glyphH: number } | null = null;
        try {
          if (iconEl && beforeStyles) {
            const wrap = document.createElement('div');
            wrap.style.position = 'absolute';
            wrap.style.inset = '0';
            wrap.style.display = 'flex';
            wrap.style.alignItems = 'center';
            wrap.style.justifyContent = 'center';
            wrap.style.pointerEvents = 'none';
            wrap.style.zIndex = '0';

            const glyph = document.createElement('span');
            glyph.textContent = (checkboxEl?.classList.contains('dx-checkbox-indeterminate') ? 'remove' : 'check');
            glyph.style.fontFamily = beforeStyles.fontFamily || 'modus-icons';
            glyph.style.fontSize = beforeStyles.fontSize || '14px';
            glyph.style.lineHeight = '1';
            glyph.style.display = 'inline-block';
            glyph.style.position = 'relative';

            wrap.appendChild(glyph);
            iconEl.appendChild(wrap);

            // Force layout
            void glyph.offsetHeight;

            const wrapRect = wrap.getBoundingClientRect();
            const glyphRect = glyph.getBoundingClientRect();
            glyphDelta = {
              dx: (glyphRect.left + glyphRect.width / 2) - (wrapRect.left + wrapRect.width / 2),
              dy: (glyphRect.top + glyphRect.height / 2) - (wrapRect.top + wrapRect.height / 2),
              glyphW: glyphRect.width,
              glyphH: glyphRect.height,
            };

            iconEl.removeChild(wrap);
          }
        } catch {
          // swallow
        }

        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:455',message:'data-row checkbox computed styles',data:{firstSelectedKey,rowIndex,hasRowEl:!!rowEl,checkboxClasses:checkboxEl?.className ?? null,hasIcon:!!iconEl,iconW:iconRect?.width ?? null,iconH:iconRect?.height ?? null,beforeContent:beforeStyles?.content ?? null,beforeDisplay:beforeStyles?.display ?? null,beforeFontFamily:beforeStyles?.fontFamily ?? null,beforeFontSize:beforeStyles?.fontSize ?? null,beforeTop:beforeStyles?.top ?? null,beforeLeft:beforeStyles?.left ?? null,beforeTransform:beforeStyles?.transform ?? null},timestamp:Date.now(),sessionId:'debug-session',runId:'data-checkbox-debug',hypothesisId:'F'})}).catch(()=>{});
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:455',message:'data-row glyph optical delta',data:{firstSelectedKey,rowIndex,isIndeterminate:checkboxEl?.classList.contains('dx-checkbox-indeterminate') ?? null,glyphDelta},timestamp:Date.now(),sessionId:'debug-session',runId:'data-checkbox-debug',hypothesisId:'F'})}).catch(()=>{});
        // #endregion
      } else {
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:455',message:'data-row checkbox computed styles (no selection)',data:{selectedRowKeysLen:selectedRowKeys.length},timestamp:Date.now(),sessionId:'debug-session',runId:'data-checkbox-debug',hypothesisId:'F'})}).catch(()=>{});
      }
    } catch {
      // swallow
    }
    // #endregion

    // Update group checkbox states after selection changes
    this.updateAllGroupSelectionCheckboxes();

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:451',message:'onSelectionChanged after updateAllGroupSelectionCheckboxes',data:{selectedItemsLen:this.selectedItems().length},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
  }

  private updateAllGroupSelectionCheckboxes(): void {
    if (!this.dataGrid?.instance) return;

    const grid = this.dataGrid.instance;
    
    // Query ALL group row elements from the DOM (not just getVisibleRows which only returns viewport rows)
    const gridElement = (grid as any).element?.() as HTMLElement | undefined;
    if (!gridElement) return;
    
    const allGroupRowElements = gridElement.querySelectorAll('.dx-group-row');
    
    // Build a map of row index -> group row data from visible rows
    const visibleRows = grid.getVisibleRows();
    const groupRowMap = new Map<number, any>();
    visibleRows.forEach((row: any, idx: number) => {
      if (row.rowType === 'group') {
        groupRowMap.set(row.rowIndex ?? idx, row);
      }
    });
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:458',message:'updateAllGroupSelectionCheckboxes',data:{domGroupRows:allGroupRowElements.length,groupRowMapSize:groupRowMap.size,selectedRowKeysLen:(grid.option?.('selectedRowKeys') ?? []).length},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    // #region agent log
    const mapKeys = Array.from(groupRowMap.keys()).slice(0, 5);
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:470',message:'groupRowMap keys sample',data:{mapKeys},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'I'})}).catch(()=>{});
    // #endregion

    allGroupRowElements.forEach((rowElement, idx) => {
      const checkbox = rowElement.querySelector('.dx-select-checkbox') as HTMLElement | null;
      if (!checkbox) return;
      
      // Get row index from aria-rowindex attribute (DevExtreme sets this)
      const ariaRowIndex = rowElement.getAttribute('aria-rowindex');
      
      // #region agent log
      if (idx < 3) {
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:475',message:'checking group row element',data:{idx,ariaRowIndex,hasCheckbox:!!checkbox},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'I'})}).catch(()=>{});
      }
      // #endregion
      
      if (!ariaRowIndex) return;
      
      const rowIndex = parseInt(ariaRowIndex, 10) - 1; // aria-rowindex is 1-based
      const groupRow = groupRowMap.get(rowIndex);
      
      // #region agent log
      if (idx < 3) {
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:480',message:'aria lookup result',data:{idx,ariaRowIndex,rowIndex,foundGroupRow:!!groupRow},timestamp:Date.now(),sessionId:'debug-session',runId:'sel-debug',hypothesisId:'I'})}).catch(()=>{});
      }
      // #endregion
      
      if (groupRow) {
        this.updateGroupCheckboxState(checkbox, groupRow.key, groupRow.groupIndex ?? 0);
      }
    });
  }
  
  // Check if a specific row is selected (reactive)
  isRowSelected(key: any): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    return this.dataGrid.instance.isRowSelected(key);
  }
  
  // Handle checkbox click for individual row
  onSelectionCheckboxClick(cell: any, event: CustomEvent): void {
    if (!this.dataGrid?.instance) return;
    
    // Prevent row click event
    event.stopPropagation();
    
    const isChecked = event.detail?.checked ?? false;
    const rowKey = cell.key;
    
    // Use DevExtreme's selection API
    if (isChecked) {
      this.dataGrid.instance.selectRows([rowKey], false);
    } else {
      this.dataGrid.instance.deselectRows([rowKey]);
    }
    
    // Update selection state immediately
    const selectedRows = this.dataGrid.instance.getSelectedRowsData() as BOMItem[];
    this.selectedItems.set(selectedRows);
    this.selectionUpdateTrigger.update(v => v + 1); // Trigger reactivity
    this.itemsSelected.emit(selectedRows);
  }
  
  // Check if all rows are selected (reactive)
  isAllSelected(): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    if (visibleRows.length === 0) return false;
    
    const visibleDataRows = visibleRows.filter(row => row.rowType === 'data');
    if (visibleDataRows.length === 0) return false;
    
    // Check if all visible data rows are selected
    return visibleDataRows.every(row => this.dataGrid.instance.isRowSelected(row.key));
  }
  
  // Check if selection is indeterminate (some but not all selected) (reactive)
  isIndeterminate(): boolean {
    // Access trigger to make this reactive
    this.selectionUpdateTrigger();
    if (!this.dataGrid?.instance) return false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    const visibleDataRows = visibleRows.filter(row => row.rowType === 'data');
    
    if (visibleDataRows.length === 0) return false;
    
    const selectedCount = visibleDataRows.filter(row => 
      this.dataGrid.instance.isRowSelected(row.key)
    ).length;
    
    return selectedCount > 0 && selectedCount < visibleDataRows.length;
  }
  
  // Handle select all checkbox click
  onSelectAllClick(event: CustomEvent): void {
    if (!this.dataGrid?.instance) return;
    
    // Prevent default behavior
    event.stopPropagation();
    
    const isChecked = event.detail?.checked ?? false;
    const visibleRows = this.dataGrid.instance.getVisibleRows();
    const visibleDataRows = visibleRows.filter(row => row.rowType === 'data');
    const rowKeys = visibleDataRows.map(row => row.key);
    
    if (isChecked) {
      // Select all visible rows
      this.dataGrid.instance.selectRows(rowKeys, false);
        } else {
      // Deselect all visible rows
      this.dataGrid.instance.deselectRows(rowKeys);
    }
    
    // Update selection state immediately
    const selectedRows = this.dataGrid.instance.getSelectedRowsData() as BOMItem[];
    this.selectedItems.set(selectedRows);
    this.selectionUpdateTrigger.update(v => v + 1); // Trigger reactivity
    this.itemsSelected.emit(selectedRows);
  }
  
  onRowPrepared(e: any): void {
    if (e.rowType === 'group') {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:539',message:'onRowPrepared group row',data:{rowType:e.rowType,key:e.key,groupIndex:e.groupIndex,hasSelectCell:!!e.rowElement?.querySelector('td.dx-command-select')},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      
      // DevExtreme handles expand/collapse functionality automatically
      // We just need to ensure the icons are styled correctly (done in CSS)
      
      // Ensure checkbox exists in group row selection column
      const selectCell = e.rowElement.querySelector('td.dx-command-select');
      if (selectCell && this.dataGrid?.instance) {
        // Check if checkbox already exists
        let checkbox = selectCell.querySelector('.dx-select-checkbox');
        
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:548',message:'checkbox exists check',data:{checkboxExists:!!checkbox,selectCellChildren:selectCell.children.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        
        // If no checkbox exists, create one manually
        if (!checkbox) {
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:551',message:'creating checkbox',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
          // #endregion
          
          // Create the checkbox structure that DevExtreme uses
          checkbox = document.createElement('div');
          checkbox.className = 'dx-select-checkbox dx-checkbox';
          
          const checkboxIcon = document.createElement('span');
          checkboxIcon.className = 'dx-checkbox-icon';
          checkbox.appendChild(checkboxIcon);
          
          selectCell.appendChild(checkbox);
          
          // Attach click handler
          checkbox.addEventListener('click', (event) => {
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:565',message:'checkbox click handler fired',data:{key:e.key},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
            // #endregion
            
            event.stopPropagation(); // Prevent row click
            this.onGroupRowCheckboxClick({ 
              row: { 
                rowType: 'group', 
                key: e.key, 
                groupIndex: e.groupIndex ?? 0 
              }, 
              event: event 
            });
          });
        }
        
        // Update checkbox state
        this.updateGroupCheckboxState(checkbox, e.key, e.groupIndex ?? 0);
        
        // #region agent log
        // Check DOM structure after state update
        setTimeout(() => {
          const iconElement = checkbox.querySelector('.dx-checkbox-icon') as HTMLElement;
          const hasChecked = checkbox.classList.contains('dx-checkbox-checked');
          const hasIndeterminate = checkbox.classList.contains('dx-checkbox-indeterminate');
          const iconBeforeStyles = iconElement ? window.getComputedStyle(iconElement, '::before') : null;
          
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:605',message:'DOM structure after update',data:{checkboxClasses:checkbox.className,hasChecked,hasIndeterminate,hasIcon:!!iconElement,iconElementTag:iconElement?.tagName,iconElementClasses:iconElement?.className,iconBeforeContent:iconBeforeStyles?.content,iconBeforeDisplay:iconBeforeStyles?.display,iconBeforeFontFamily:iconBeforeStyles?.fontFamily,checkboxParent:checkbox.parentElement?.tagName,checkboxParentClasses:checkbox.parentElement?.className},timestamp:Date.now(),sessionId:'debug-session',runId:'dom-structure',hypothesisId:'C'})}).catch(()=>{});
        }, 100);
        // #endregion
      }
    }
  }
  
  // Actions
  exportToCSV(): void {
    this.exportRequested.emit('csv');
  }

  exportToExcel(): void {
    this.exportRequested.emit('excel');
  }
  
  openImport(): void {
    this.importRequested.emit();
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
      setTimeout(() => this.addCloseButtonToColumnChooser(), 150);
    }
  }
  
  // Hide column chooser
  hideColumnChooser(): void {
    if (this.dataGrid?.instance) {
      this.dataGrid.instance.hideColumnChooser();
    }
  }
  
  // Add close button to column chooser
  private addCloseButtonToColumnChooser(): void {
    console.log('🔍 Looking for column chooser popup...');
    
    // Find the column chooser popup - try multiple selectors
    let popup = document.querySelector('.dx-popup-wrapper.dx-datagrid-column-chooser-mode-drag');
    if (!popup) {
      popup = document.querySelector('.dx-overlay-wrapper.dx-popup-wrapper');
      console.log('📍 Trying alternate selector:', !!popup);
    }
    
    if (!popup) {
      console.warn('❌ Column chooser popup not found');
      return;
    }
    
    console.log('✅ Found popup:', popup);
    
    // Check if close button already exists
    if (popup.querySelector('.custom-close-btn')) {
      console.log('⚠️ Close button already exists');
      return;
    }
    
    // Find the toolbar or title area - DevExtreme uses dx-toolbar for the header
    let headerElement = popup.querySelector('.dx-toolbar') as HTMLElement;
    if (!headerElement) {
      headerElement = popup.querySelector('.dx-popup-title') as HTMLElement;
    }
    
    if (!headerElement) {
      console.warn('❌ Header element not found');
      return;
    }
    
    console.log('✅ Found header element:', headerElement);
    
    // Create close button
    const closeButton = document.createElement('button');
    closeButton.className = 'custom-close-btn';
    closeButton.innerHTML = '<i class="modus-icons">close</i>';
    closeButton.title = 'Close';
    closeButton.onclick = () => this.hideColumnChooser();
    
    // Apply inline styles directly to ensure positioning
    closeButton.style.position = 'absolute';
    closeButton.style.right = '12px';
    closeButton.style.top = '50%';
    closeButton.style.transform = 'translateY(-50%)';
    closeButton.style.width = '28px';
    closeButton.style.height = '28px';
    closeButton.style.border = 'none';
    closeButton.style.background = 'transparent';
    closeButton.style.cursor = 'pointer';
    closeButton.style.display = 'flex';
    closeButton.style.alignItems = 'center';
    closeButton.style.justifyContent = 'center';
    closeButton.style.borderRadius = '4px';
    closeButton.style.zIndex = '1000';
    
    // Ensure parent has relative positioning
    if (headerElement) {
      headerElement.style.position = 'relative';
      headerElement.style.paddingRight = '40px';
    }
    
    // Add to header
    headerElement.appendChild(closeButton);
    console.log('✅ Close button added!');
  }
  
  // Add close button to column chooser when it's initialized
  onColumnChooserInitialized(e: any): void {
    // This will be called when the column chooser is shown
    // We'll use CSS to add the close button via ::before or ::after pseudo-element
  }
  
  // Grouping
  private applyGrouping(): void {
    if (!this.dataGrid?.instance) return;
    
    const grid = this.dataGrid.instance;
    grid.clearGrouping();
    
    const groupByField = this.groupBy();
    if (groupByField === 'none') return;
    
    const fieldMapping: Record<string, string> = {
      'category': 'category',
      'workPackage': 'workPackageName',
      'spool': 'spoolName',
      'assembly': 'assemblyName',
    };
    
    const dataField = fieldMapping[groupByField];
    if (dataField) {
      grid.columnOption(dataField, 'groupIndex', 0);
    }
  }
  
  // Get all child row keys for a group
  getGroupChildrenKeys(groupKey: any, groupIndex: number): any[] {
    if (!this.dataGrid?.instance) return [];
    
    const grid = this.dataGrid.instance;
    const visibleRows = grid.getVisibleRows();
    const childKeys: any[] = [];
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:773',message:'getGroupChildrenKeys entry',data:{groupKey,groupIndex,visibleRowsCount:visibleRows.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    // Find the group row
    const groupRow = visibleRows.find(row => 
      row.rowType === 'group' && 
      row.key === groupKey && 
      row.groupIndex === groupIndex
    );
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:787',message:'groupRow found',data:{groupRowFound:!!groupRow,groupRowKey:groupRow?.key,groupRowIsExpanded:groupRow?.isExpanded},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    if (!groupRow) return [];
    
    // Get the index of the group row
    const groupRowIndex = visibleRows.indexOf(groupRow);
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:798',message:'starting child search',data:{groupRowIndex,rowsAfterGroup:visibleRows.length-groupRowIndex-1,groupIsExpanded:groupRow.isExpanded},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    // If group is collapsed, get children from dataSource using the grouping field
    if (!groupRow.isExpanded) {
      // Get the current grouping configuration from columns
      const columns = grid.getVisibleColumns();
      const groupedColumns = columns.filter((col: any) => col.groupIndex >= 0)
        .sort((col1: any, col2: any) => col1.groupIndex - col2.groupIndex);
      
      if (groupedColumns.length > groupIndex) {
        const groupColumn = groupedColumns[groupIndex] as any;
        const groupField = groupColumn?.selector || groupColumn?.dataField;
        
        if (groupField) {
          // IMPORTANT: `grid.getDataSource().items()` can return grouped nodes when grouping is enabled.
          // Our grid input `[dataSource]="filteredItems()"` is already the flat, filtered list, so use it
          // to reliably find children even when groups are collapsed.
          const allItems: any[] = this.filteredItems?.() ?? [];
            
            // Filter items that match the group key.
            //
            // DevExtreme group keys can be arrays representing the full group path,
            // e.g. ["Work Package A", "Spool 1"] for nested grouping.
            // When collapsed, we need to match the item against the group path up to `groupIndex`.
            const groupKeyPath = Array.isArray(groupKey) ? groupKey : [groupKey];

            const matchingItems = allItems.filter((item: any) => {
              for (let level = 0; level <= groupIndex; level++) {
                const expectedValue = groupKeyPath[level];
                const levelColumn = groupedColumns[level] as any;
                const levelField = levelColumn?.selector || levelColumn?.dataField;

                if (!levelField) return false;

                const itemValue = typeof levelField === 'function' ? levelField(item) : item[levelField];
                if (JSON.stringify(itemValue) !== JSON.stringify(expectedValue)) return false;
              }

              return true;
            });
            
            const keys = matchingItems.map((item: any) => grid.keyOf(item));
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:830',message:'found children from dataSource',data:{childrenCount:keys.length,groupField,firstFewKeys:keys.slice(0,3)},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
            // #endregion
            return keys;
        }
      }
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:854',message:'group collapsed, no children found',data:{groupedColumnsLength:groupedColumns.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      return []; // Can't get children if group is collapsed
    }
    
    // Iterate through rows after the group row to find all children
    for (let i = groupRowIndex + 1; i < visibleRows.length; i++) {
      const row = visibleRows[i];
      
      // #region agent log
      if (i === groupRowIndex + 1 || i === groupRowIndex + 2) {
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:860',message:'iterating rows',data:{i,rowType:row.rowType,rowGroupIndex:row.groupIndex,hasData:!!row.data,rowKey:row.key},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
      }
      // #endregion
      
      // Stop if we hit another group row at the same or higher level
      if (row.rowType === 'group') {
        if (row.groupIndex <= groupIndex) {
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:867',message:'hit sibling/parent group, stopping',data:{rowGroupIndex:row.groupIndex,currentGroupIndex:groupIndex},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          break; // We've hit a sibling or parent group
        }
        // This is a nested group, continue to find its children
        continue;
      }
      
      // This is a data row that belongs to this group
      if (row.rowType === 'data' && row.data) {
        childKeys.push(row.key);
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:876',message:'added child key',data:{childKey:row.key,childKeysCount:childKeys.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
      }
    }
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:881',message:'getGroupChildrenKeys returning',data:{totalChildren:childKeys.length,firstFewKeys:childKeys.slice(0,3)},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    return childKeys;
  }
  
  // Handle group row checkbox click - select/deselect all children
  onGroupRowCheckboxClick(e: any): void {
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
      // Select all children
      grid.selectRows(childKeys, false);
    }
    
    // Update selection state immediately
    const selectedRows = grid.getSelectedRowsData() as BOMItem[];
    this.selectedItems.set(selectedRows);
    this.selectionUpdateTrigger.update(v => v + 1);
    this.itemsSelected.emit(selectedRows);
    // Do not use setTimeout-based synchronization: DevExtreme will emit onSelectionChanged
    // and that path re-computes all visible group checkbox states.
  }
  
  // Helper method to update group checkbox state
  private updateGroupCheckboxState(checkbox: HTMLElement, groupKey: any, groupIndex: number): void {
    const isFullySelected = this.isGroupFullySelected(groupKey, groupIndex);
    const isPartiallySelected = this.isGroupPartiallySelected(groupKey, groupIndex);
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:877',message:'updateGroupCheckboxState entry',data:{groupKey,groupIndex,isFullySelected,isPartiallySelected,beforeClasses:checkbox.className,checkboxTag:checkbox.tagName},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    
    // Update checkbox classes to reflect state
    if (isFullySelected) {
      checkbox.classList.add('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:886',message:'added checked class',data:{classesAfterAdd:checkbox.className},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
    } else if (isPartiallySelected) {
      checkbox.classList.add('dx-checkbox-indeterminate');
      checkbox.classList.remove('dx-checkbox-checked');
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:891',message:'added indeterminate class',data:{classesAfterAdd:checkbox.className},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
    } else {
      checkbox.classList.remove('dx-checkbox-checked');
      checkbox.classList.remove('dx-checkbox-indeterminate');
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:896',message:'removed both classes',data:{classesAfterRemove:checkbox.className},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
    }
    
    // Force a reflow to ensure CSS is applied
    void checkbox.offsetHeight;
    
    // Check styles after a brief delay to ensure rendering
    setTimeout(() => {
      // #region agent log
      const iconElement = checkbox.querySelector('.dx-checkbox-icon') as HTMLElement;
      const hasCheckedClass = checkbox.classList.contains('dx-checkbox-checked');
      const hasIndeterminateClass = checkbox.classList.contains('dx-checkbox-indeterminate');
      
      let iconStyles: any = null;
      let beforeStyles: any = null;
      let glyphDelta: { dx: number; dy: number; glyphW: number; glyphH: number } | null = null;
      
      if (iconElement) {
        iconStyles = window.getComputedStyle(iconElement);
        beforeStyles = window.getComputedStyle(iconElement, '::before');
        
        // Get actual dimensions
        const iconRect = iconElement.getBoundingClientRect();
        
        // Check if ::before pseudo-element is actually rendered
        const beforeContent = beforeStyles.content;
        const beforeDisplay = beforeStyles.display;
        const beforeFontFamily = beforeStyles.fontFamily;
        
        // Try to get the actual rendered text by checking if font is loaded
        const testSpan = document.createElement('span');
        testSpan.style.fontFamily = 'modus-icons';
        testSpan.style.fontSize = '16px';
        testSpan.textContent = hasCheckedClass ? 'check' : (hasIndeterminateClass ? 'remove' : '');
        document.body.appendChild(testSpan);
        const testRect = testSpan.getBoundingClientRect();
        document.body.removeChild(testSpan);

        // Measure glyph optical center for group checkbox (checked/indeterminate only)
        try {
          if (hasCheckedClass || hasIndeterminateClass) {
            const wrap = document.createElement('div');
            wrap.style.position = 'absolute';
            wrap.style.inset = '0';
            wrap.style.display = 'flex';
            wrap.style.alignItems = 'center';
            wrap.style.justifyContent = 'center';
            wrap.style.pointerEvents = 'none';

            const glyph = document.createElement('span');
            glyph.textContent = hasIndeterminateClass ? 'remove' : 'check';
            glyph.style.fontFamily = beforeStyles.fontFamily || 'modus-icons';
            glyph.style.fontSize = beforeStyles.fontSize || '14px';
            glyph.style.lineHeight = '1';
            glyph.style.display = 'inline-block';
            wrap.appendChild(glyph);

            iconElement.appendChild(wrap);
            void glyph.offsetHeight;

            const wrapRect = wrap.getBoundingClientRect();
            const glyphRect = glyph.getBoundingClientRect();
            glyphDelta = {
              dx: (glyphRect.left + glyphRect.width / 2) - (wrapRect.left + wrapRect.width / 2),
              dy: (glyphRect.top + glyphRect.height / 2) - (wrapRect.top + wrapRect.height / 2),
              glyphW: glyphRect.width,
              glyphH: glyphRect.height,
            };
            iconElement.removeChild(wrap);
          }
        } catch {
          // swallow
        }
        
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:904',message:'icon computed styles after delay',data:{hasIcon:true,hasCheckedClass,hasIndeterminateClass,iconWidth:iconRect.width,iconHeight:iconRect.height,iconDisplay:iconStyles.display,iconPosition:iconStyles.position,iconAlignItems:iconStyles.alignItems,iconJustifyContent:iconStyles.justifyContent,iconFontSize:iconStyles.fontSize,iconLineHeight:iconStyles.lineHeight,beforeContent,beforeDisplay,beforeFontFamily,beforeFontSize:beforeStyles.fontSize,beforePosition:beforeStyles.position,beforeTop:beforeStyles.top,beforeLeft:beforeStyles.left,beforeTransform:beforeStyles.transform,beforeWidth:beforeStyles.width,beforeHeight:beforeStyles.height,beforeLineHeight:beforeStyles.lineHeight,testIconWidth:testRect.width,testIconHeight:testRect.height},timestamp:Date.now(),sessionId:'debug-session',runId:'icon-centering-v2',hypothesisId:'B'})}).catch(()=>{});

        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:904',message:'group checkbox glyph optical delta',data:{hasCheckedClass,hasIndeterminateClass,glyphDelta},timestamp:Date.now(),sessionId:'debug-session',runId:'icon-centering-v2',hypothesisId:'B'})}).catch(()=>{});
      } else {
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:904',message:'no icon element found after delay',data:{hasIcon:false,hasCheckedClass,hasIndeterminateClass,checkboxClasses:checkbox.className},timestamp:Date.now(),sessionId:'debug-session',runId:'icon-centering-v2',hypothesisId:'B'})}).catch(()=>{});
      }
      // #endregion
    }, 50);
  }
  
  // Check if all children in a group are selected
  isGroupFullySelected(groupKey: any, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) return false;
    
    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:919',message:'isGroupFullySelected',data:{groupKey,groupIndex,childrenKeysCount:childKeys.length,firstFewKeys:childKeys.slice(0,3)},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    if (childKeys.length === 0) return false;
    
    const grid = this.dataGrid.instance;
    const allSelected = childKeys.every(key => {
      const isSelected = grid.isRowSelected(key);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:928',message:'checking row selection',data:{key,isSelected},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      return isSelected;
    });
    
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:933',message:'isGroupFullySelected result',data:{allSelected,childrenCount:childKeys.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    
    return allSelected;
  }
  
  // Check if some (but not all) children in a group are selected
  isGroupPartiallySelected(groupKey: any, groupIndex: number): boolean {
    if (!this.dataGrid?.instance) return false;
    
    const childKeys = this.getGroupChildrenKeys(groupKey, groupIndex);
    if (childKeys.length === 0) return false;
    
    const grid = this.dataGrid.instance;
    const selectedCount = childKeys.filter(key => grid.isRowSelected(key)).length;
    
    // #region agent log
    const result = selectedCount > 0 && selectedCount < childKeys.length;
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'bom-grid.component.ts:1207',message:'isGroupPartiallySelected',data:{groupKey,groupIndex,childKeysCount:childKeys.length,selectedCount,result,firstChildKeys:childKeys.slice(0,3)},timestamp:Date.now(),sessionId:'debug-session',runId:'partial-debug',hypothesisId:'H'})}).catch(()=>{});
    // #endregion
    
    return result;
  }
  
  // Status badge color
  getStatusColor(status: BOMItemStatus): string {
    const colors: Record<BOMItemStatus, string> = {
      'pending': '#6a6e79',
      'validated': '#0063a3',
      'approved': '#1e8e3e',
      'fabricated': '#e49325',
      'shipped': '#8e44ad',
      'installed': '#27ae60',
    };
    return colors[status] || '#6a6e79';
  }
  
  // Category icon
  getCategoryIcon(category: BOMCategory): string {
    const icons: Record<string, string> = {
      'Pipe': 'horizontal_rule',
      'Fitting': 'settings',
      'Valve': 'tune',
      'Flange': 'radio_button_unchecked',
      'Support': 'support',
      'Structural Column': 'view_column',
      'Structural Framing': 'crop_square',
      'Structural Connection': 'link',
      'Plate': 'crop_landscape',
      'Fastener': 'push_pin',
    };
    return icons[category] || 'category';
  }
  
  // Format helpers
  formatWeight(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }
  
  formatCurrency(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
  
  // Group totals formatting
  formatGroupQuantity(e: any): string {
    const value = e.value ?? 0;
    return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  
  formatGroupWeight(e: any): string {
    const value = e.value ?? 0;
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }
  
  formatGroupCount(e: any): string {
    const value = e.value ?? 0;
    return `(${value.toLocaleString('en-US')})`;
  }
  
  // Custom summary calculation
  calculateSummary(options: any): void {
    if (options.name === 'totalWeight') {
      if (options.summaryProcess === 'start') {
        options.totalValue = 0;
      } else if (options.summaryProcess === 'calculate') {
        options.totalValue += options.value.totalWeight || 0;
      }
    }
    if (options.name === 'totalQuantity') {
      if (options.summaryProcess === 'start') {
        options.totalValue = 0;
      } else if (options.summaryProcess === 'calculate') {
        options.totalValue += options.value.quantity || 0;
      }
    }
  }
  
  // Get material from properties
  getMaterial(rowData: BOMItem): string {
    return (rowData.properties?.['material'] as string) || '-';
  }
  
  // Helper: Get work package name by ID
  getWorkPackageName(id: string): string {
    const wp = this.workPackages.find(w => w.id === id);
    return wp?.name || id;
  }
  
  // Helper: Get spool/assembly name by ID
  getSpoolName(id: string): string {
    const spool = this.spools.find(s => s.id === id);
    return spool?.name || id;
  }
}

