import { Component, Input, Output, EventEmitter, signal, computed, effect, OnInit, AfterViewInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import { ModusWcButton, ModusWcBadge, ModusWcCheckbox, ModusWcSelect } from '@trimble-oss/moduswebcomponents-angular';
import { BOMItem, BOMCategory, BOMItemStatus, BOMSummary, BOMFilterState, WorkPackage, Spool } from '../bom.models';
import { BomGridToolbarComponent } from './bom-grid-toolbar/bom-grid-toolbar.component';
import { BomGridSummaryComponent } from './bom-grid-summary/bom-grid-summary.component';

@Component({
  selector: 'fabui-bom-grid',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    ModusWcButton,
    ModusWcBadge,
    ModusWcCheckbox,
    ModusWcSelect,
    BomGridToolbarComponent,
    BomGridSummaryComponent,
  ],
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
})
export class BomGridComponent implements OnInit, AfterViewInit {
  @ViewChild(DxDataGridComponent) dataGrid!: DxDataGridComponent;
  
  // Inputs
  @Input() set items(value: BOMItem[]) {
    this._items.set(value);
    // Initialize grid data source when items are set
    this.updateGridDataSource();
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
  toolbarCollapsed = signal<boolean>(true); // Default to collapsed
  
  // Grid data source - updated when filters change
  gridDataSource: BOMItem[] = [];
  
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
  
  constructor(private cdr: ChangeDetectorRef) {
    // Effect to refresh grid when filteredItems changes
    effect(() => {
      const items = this.filteredItems();
      // Refresh grid when filtered data changes - use spread to create new array reference
      if (this.dataGrid?.instance) {
        setTimeout(() => {
          this.dataGrid.instance.option('dataSource', [...items]);
          this.dataGrid.instance.refresh();
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }
  
  ngOnInit(): void {
    // Load toolbar collapsed state from localStorage
    const saved = localStorage.getItem('bom-toolbar-collapsed');
    if (saved !== null) {
      this.toolbarCollapsed.set(saved === 'true');
    }
  }
  
  ngAfterViewInit(): void {
    // Ensure grid is initialized and update with current filtered data
    setTimeout(() => {
      if (this.dataGrid?.instance) {
        this.dataGrid.instance.option('dataSource', [...this.filteredItems()]);
        this.dataGrid.instance.refresh();
      }
    }, 100);
  }
  
  // Toggle toolbar collapsed state
  toggleToolbarCollapse(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    localStorage.setItem('bom-toolbar-collapsed', newState.toString());
  }
  
  // Event handlers - Now receive direct values from child components
  onSearchChange(value: string): void {
    console.log('Search changed:', value);
    this.searchTerm.set(value);
    this.updateGridDataSource();
  }
  
  onCategoryFilterChange(value: BOMCategory | 'all'): void {
    console.log('Category filter changed:', value);
    this.filterCategory.set(value);
    this.updateGridDataSource();
  }
  
  onWorkPackageFilterChange(value: string): void {
    console.log('Work Package filter changed:', value);
    this.filterWorkPackage.set(value);
    this.updateGridDataSource();
  }
  
  onSpoolFilterChange(value: string): void {
    console.log('Spool filter changed:', value);
    this.filterSpool.set(value);
    this.updateGridDataSource();
  }
  
  onStatusFilterChange(value: BOMItemStatus | 'all'): void {
    console.log('Status filter changed:', value);
    this.filterStatus.set(value);
    this.updateGridDataSource();
  }
  
  private updateGridDataSource(): void {
    const filteredData = this.filteredItems();
    console.log('Updating grid with filtered data:', filteredData.length, 'items');
    
    // Update the property used in template
    this.gridDataSource = [...filteredData];
    
    if (this.dataGrid?.instance) {
      // Update dataSource directly
      this.dataGrid.instance.option('dataSource', this.gridDataSource);
      // Force refresh
      this.dataGrid.instance.refresh();
      this.cdr.detectChanges();
    } else {
      // If grid not ready, try again
      setTimeout(() => this.updateGridDataSource(), 100);
    }
  }
  
  
  onGroupByChange(value: string): void {
    this.groupBy.set(value as 'none' | 'category' | 'workPackage' | 'spool' | 'assembly');
    this.applyGrouping();
  }
  
  onAutoSelectToggle(): void {
    this.autoSelectToggled.emit(!this.autoSelectEnabled);
  }
  
  onDataLoadCountChange(value: number): void {
    this.dataLoadCountChanged.emit(value);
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

