import { Component, Input, Output, EventEmitter, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { ModusWcButtonComponent, ModusWcSelectComponent, ModusWcCheckboxComponent, ModusWcBadgeComponent, ModusWcTextInputComponent, ModusWcSwitchComponent, ModusWcAccordionComponent, ModusWcCollapseComponent } from '@hcworkspace/fabui-design/ui-components';
import { BOMItem, BOMCategory, BOMItemStatus, BOMSummary, BOMFilterState, WorkPackage, Spool } from '../bom.models';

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
    { value: '100', label: '100 items' },
    { value: '500', label: '500 items' },
    { value: '1000', label: '1,000 items' },
    { value: '2000', label: '2,000 items' },
    { value: '5000', label: '5,000 items' },
    { value: '10000', label: '10,000 items' },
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
    
    items.forEach(item => {
      totalQuantity += item.quantity;
      totalWeight += item.totalWeight || 0;
      totalCost += item.totalCost || 0;
      
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
      if (item.workPackageName) {
        workPackageCounts[item.workPackageName] = (workPackageCounts[item.workPackageName] || 0) + 1;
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
    };
  });
  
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
    // Handle group row clicks - toggle expand/collapse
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
    const selectedRows = e.selectedRowsData as BOMItem[];
    this.selectedItems.set(selectedRows);
    this.itemsSelected.emit(selectedRows);
  }
  
  onRowPrepared(e: any): void {
    if (e.rowType === 'group') {
      // Find the group cell to add expand/collapse icon
      const groupCell = e.rowElement.querySelector('.dx-group-cell');
      if (groupCell) {
        // Get or create the icon element
        let icon = groupCell.querySelector('.group-expand-icon');
        if (!icon) {
          icon = document.createElement('i');
          icon.className = 'modus-icons group-expand-icon';
          
          // Insert at the beginning of the group cell
          const firstChild = groupCell.firstChild;
          if (firstChild) {
            groupCell.insertBefore(icon, firstChild);
          } else {
            groupCell.appendChild(icon);
          }
        }
        
        // Update icon based on expanded state
        if (e.isExpanded) {
          icon.textContent = 'expand_more'; // Down caret when expanded
        } else {
          icon.textContent = 'chevron_right'; // Right caret when collapsed
        }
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
}

