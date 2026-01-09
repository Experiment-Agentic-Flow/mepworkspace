import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton, ModusWcSelect, ModusWcTextInput, ModusWcCheckbox } from '@trimble-oss/moduswebcomponents-angular';
import { BOMCategory, BOMItemStatus } from '../../bom.models';

/**
 * BOM Grid Toolbar - Search, filters, grouping, and actions
 */
@Component({
  selector: 'fabui-bom-grid-toolbar',
  standalone: true,
  imports: [CommonModule, ModusWcButton, ModusWcSelect, ModusWcTextInput, ModusWcCheckbox],
  template: `
    <div class="bom-toolbar" [class.collapsed]="collapsed()">
      <!-- Search -->
      <div class="toolbar-section search-section">
        <modus-wc-text-input
          size="sm"
          placeholder="Search by part #, name, material..."
          [value]="searchTerm()"
          (valueChange)="onSearchInput($event)">
        </modus-wc-text-input>
      </div>
      
      <!-- Collapse Toggle Button -->
      <modus-wc-button
        class="toolbar-collapse-toggle"
        variant="icon"
        button-style="borderless"
        size="sm"
        [attr.title]="collapsed() ? 'Expand filters' : 'Collapse filters'"
        (buttonClick)="collapseToggled.emit()">
        <i class="modus-icons">{{ collapsed() ? 'expand_more' : 'expand_less' }}</i>
      </modus-wc-button>
      
      <!-- Collapsible Sections -->
      @if (!collapsed()) {
        <!-- Filters -->
        <div class="toolbar-section filters-section">
          <!-- Category Filter -->
          <modus-wc-select
            class="filter-select filter-category"
            size="sm"
            [options]="categoryOptions()"
            [value]="categoryFilter()"
            (inputChange)="onCategoryChange($event)">
          </modus-wc-select>
          
          <!-- Work Package Filter -->
          <modus-wc-select
            class="filter-select filter-work-package"
            size="sm"
            [options]="workPackageOptions()"
            [value]="workPackageFilter()"
            (inputChange)="onWorkPackageChange($event)">
          </modus-wc-select>
          
          <!-- Assembly Filter -->
          <modus-wc-select
            class="filter-select filter-assembly"
            size="sm"
            [options]="spoolOptions()"
            [value]="spoolFilter()"
            (inputChange)="onSpoolChange($event)">
          </modus-wc-select>
          
          <!-- Status Filter -->
          <modus-wc-select
            class="filter-select filter-status"
            size="sm"
            [options]="statusOptions()"
            [value]="statusFilter()"
            (inputChange)="onStatusChange($event)">
          </modus-wc-select>
        </div>
        
        <!-- Group By -->
        <div class="toolbar-section group-section">
          <label class="group-label">Group by:</label>
          <modus-wc-select
            class="filter-select filter-group-by"
            size="sm"
            [options]="groupOptions()"
            [value]="groupBy()"
            (inputChange)="onGroupByChange($event)">
          </modus-wc-select>
        </div>
        
        <!-- Data Load Size Selector -->
        <div class="toolbar-section load-size-section">
          <label class="load-size-label">Load:</label>
          <modus-wc-select
            class="filter-select filter-load-size"
            size="sm"
            [options]="loadSizeOptions"
            [value]="loadSize().toString()"
            (inputChange)="onLoadSizeChange($event)">
          </modus-wc-select>
        </div>
        
        <!-- Actions -->
        <div class="toolbar-section actions-section">
          <!-- Auto-Select Toggle -->
          <modus-wc-checkbox
            size="small"
            label="Auto-select"
            [attr.checked]="autoSelectEnabled() ? 'checked' : null"
            (checkboxClick)="autoSelectToggled.emit()">
          </modus-wc-checkbox>
          
          <div class="action-buttons">
            <modus-wc-button 
              class="action-btn" 
              color="tertiary"
              size="sm"
              variant="icon"
              button-style="borderless"
              attr.title="Import from CSV/Excel" 
              (buttonClick)="importRequested.emit()">
              <i class="modus-icons">upload</i>
            </modus-wc-button>
            
            <modus-wc-button 
              class="action-btn" 
              color="tertiary"
              size="sm"
              button-style="borderless"
              attr.title="Show/Hide Columns" 
              (buttonClick)="columnChooserRequested.emit()">
              <i class="modus-icons">columns</i>
            </modus-wc-button>
            
            <modus-wc-button 
              class="action-btn" 
              color="tertiary"
              size="sm"
              variant="icon"
              button-style="borderless"
              attr.title="Export to CSV" 
              (buttonClick)="exportRequested.emit()">
              <i class="modus-icons">download</i>
            </modus-wc-button>
            
            <modus-wc-button 
              class="action-btn" 
              color="tertiary"
              size="sm"
              button-style="borderless"
              attr.title="Clear Filters" 
              (buttonClick)="clearFiltersRequested.emit()">
              <i class="modus-icons">filter_off</i>
            </modus-wc-button>
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: '../bom-grid.component.scss'
})
export class BomGridToolbarComponent {
  // Inputs
  readonly searchTerm = input<string>('');
  readonly collapsed = input<boolean>(false);
  readonly categoryFilter = input<BOMCategory | 'all'>('all');
  readonly workPackageFilter = input<string>('all');
  readonly spoolFilter = input<string>('all');
  readonly statusFilter = input<BOMItemStatus | 'all'>('all');
  readonly groupBy = input<string>('none');
  readonly loadSize = input<number>(1000);
  readonly autoSelectEnabled = input<boolean>(true);
  
  readonly categoryOptions = input<Array<{value: string; label: string}>>([]);
  readonly workPackageOptions = input<Array<{value: string; label: string}>>([]);
  readonly spoolOptions = input<Array<{value: string; label: string}>>([]);
  readonly statusOptions = input<Array<{value: string; label: string}>>([]);
  readonly groupOptions = input<Array<{value: string; label: string}>>([]);
  
  // Load size options (static)
  readonly loadSizeOptions = [
    { value: '100', label: '100 items' },
    { value: '500', label: '500 items' },
    { value: '1000', label: '1,000 items' },
    { value: '2000', label: '2,000 items' },
    { value: '5000', label: '5,000 items' },
    { value: '10000', label: '10,000 items' }
  ];
  
  // Outputs
  readonly searchChanged = output<string>();
  readonly collapseToggled = output<void>();
  readonly categoryChanged = output<BOMCategory | 'all'>();
  readonly workPackageChanged = output<string>();
  readonly spoolChanged = output<string>();
  readonly statusChanged = output<BOMItemStatus | 'all'>();
  readonly groupByChanged = output<string>();
  readonly loadSizeChanged = output<number>();
  readonly autoSelectToggled = output<void>();
  readonly importRequested = output<void>();
  readonly columnChooserRequested = output<void>();
  readonly exportRequested = output<void>();
  readonly clearFiltersRequested = output<void>();
  
  onSearchInput(value: string): void {
    this.searchChanged.emit(value);
  }
  
  onCategoryChange(event: any): void {
    // Modus select events wrap the value in event.detail.target.value
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    console.log('Toolbar: Category changed to:', value);
    this.categoryChanged.emit(value as BOMCategory | 'all');
  }
  
  onWorkPackageChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    console.log('Toolbar: Work Package changed to:', value);
    this.workPackageChanged.emit(value);
  }
  
  onSpoolChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    console.log('Toolbar: Spool changed to:', value);
    this.spoolChanged.emit(value);
  }
  
  onStatusChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    console.log('Toolbar: Status changed to:', value);
    this.statusChanged.emit(value as BOMItemStatus | 'all');
  }
  
  onGroupByChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    console.log('Toolbar: GroupBy changed to:', value);
    this.groupByChanged.emit(value);
  }
  
  onLoadSizeChange(value: string): void {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      this.loadSizeChanged.emit(numValue);
    }
  }
}
