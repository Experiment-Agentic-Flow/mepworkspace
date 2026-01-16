import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModusWcCheckboxComponent, ModusWcTextInputComponent, ModusWcButtonComponent, ModusWcCollapseComponent } from '@hcworkspace/fabui-design/ui-components';
import { FilterOption } from '../filter-panel.models';

/**
 * Reusable filter section component
 * Displays a collapsible section with checkboxes for filtering
 */
@Component({
  selector: 'fabui-filter-section',
  standalone: true,
  imports: [CommonModule, FormsModule, ModusWcCheckboxComponent, ModusWcTextInputComponent, ModusWcButtonComponent, ModusWcCollapseComponent],
  templateUrl: './filter-section.component.html',
  styleUrls: ['./filter-section.component.scss']
})
export class FilterSectionComponent {
  // Inputs
  readonly title = input<string>('');
  readonly options = input<FilterOption[]>([]);
  readonly selectedValues = input<string[]>([]);
  readonly showSearch = input<boolean>(false); // Only show search if > 15 items
  readonly expanded = input<boolean>(true); // Default to expanded
  
  // Outputs
  readonly selectionChanged = output<{ value: string; selected: boolean }>();
  readonly selectAll = output<void>();
  readonly deselectAll = output<void>();
  
  // Internal state
  searchTerm = signal<string>('');
  
  // Computed collapse options
  readonly collapseOptions = computed(() => {
    const title = this.title();
    const hasActive = this.hasActiveFilter();
    return {
      title: hasActive ? `${title} ●` : title,
      size: 'sm' as const
    };
  });
  
  // Computed filtered options based on search
  readonly filteredOptions = computed(() => {
    const opts = this.options();
    const search = this.searchTerm().toLowerCase().trim();
    
    if (!search) {
      return opts;
    }
    
    return opts.filter(opt => 
      opt.label.toLowerCase().includes(search) ||
      opt.value.toLowerCase().includes(search)
    );
  });
  
  // Computed: all selected
  readonly allSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();
    
    if (filtered.length === 0) return false;
    
    return filtered.every(opt => selected.includes(opt.value));
  });
  
  // Computed: some selected
  readonly someSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();
    
    if (filtered.length === 0) return false;
    
    const selectedCount = filtered.filter(opt => selected.includes(opt.value)).length;
    return selectedCount > 0 && selectedCount < filtered.length;
  });
  
  // Computed: has active filter (some options are selected)
  readonly hasActiveFilter = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();
    
    if (filtered.length === 0) return false;
    
    // Show dot when some (but not all) options are selected
    return filtered.some(opt => selected.includes(opt.value)) && !this.allSelected();
  });
  
  
  onItemClick(value: string): void {
    // Toggle the checkbox when item is clicked
    if (this.options().find(opt => opt.value === value)?.disabled) {
      return; // Don't toggle if disabled
    }
    const isSelected = this.isOptionSelected(value);
    this.selectionChanged.emit({ value, selected: !isSelected });
  }
  
  onOptionChange(value: string, selected: boolean): void {
    this.selectionChanged.emit({ value, selected });
  }
  
  onSelectAll(): void {
    this.selectAll.emit();
  }
  
  onDeselectAll(): void {
    this.deselectAll.emit();
  }
  
  onSearchChange(value: string): void {
    this.searchTerm.set(value);
  }
  
  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    // Handle expand/collapse if needed
    // The collapse component handles its own state
  }
  
  isOptionSelected(value: string): boolean {
    return this.selectedValues().includes(value);
  }
}
