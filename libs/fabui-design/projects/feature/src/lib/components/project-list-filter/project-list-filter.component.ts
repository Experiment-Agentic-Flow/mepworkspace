import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, input, InputSignal, output, ViewChild, computed } from '@angular/core';
import { ModusWcButtonComponent, ModusWcTextInputComponent, ModusWcCheckboxComponent, ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-project-list-filter',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcCheckboxComponent, ModusWcTextInputComponent],
  templateUrl: './project-list-filter.component.html',
  styleUrls: ['./project-list-filter.component.scss'],
})
export class ProjectListFilterComponent {
  // Inputs
  showViewToggle: InputSignal<boolean> = input.required<boolean>();
  viewMode: InputSignal<'grid' | 'list' | 'table'> = input.required<'grid' | 'list' | 'table'>();
  searchTerm: InputSignal<string> = input.required<string>();
  sortBy: InputSignal<string> = input.required<string>();
  hideCompleted: InputSignal<boolean> = input.required<boolean>();
  selectedStatus: InputSignal<string> = input<string>('all');
  selectedPriority: InputSignal<string> = input<string>('all');
  activeFilterCount: InputSignal<number> = input<number>(0);
  totalProjects: InputSignal<number> = input.required<number>();
  filteredCount: InputSignal<number> = input.required<number>();
  
  // Computed: Check if filters are active (either explicit count or filtered differs from total)
  hasActiveFilters = computed(() => {
    const explicitCount = this.activeFilterCount();
    const hasFiltering = this.filteredCount() < this.totalProjects() && this.totalProjects() > 0;
    return explicitCount > 0 || hasFiltering;
  });
  showSortDropdown: InputSignal<boolean> = input.required<boolean>();
  sortOptions: InputSignal<SelectOption[]> = input.required<SelectOption[]>();

  // Outputs
  viewModeChange = output<'grid' | 'list' | 'table'>();
  searchChange = output<string>();
  sortDropdownToggle = output<void>();
  sortSelect = output<string>();
  hideCompletedToggle = output<void>();
  filterToolbarMouseLeave = output<void>();

  @ViewChild('filterToolbar', { read: ElementRef }) filterToolbar?: ElementRef;

  // Get label for sort dropdown
  getDropdownSortLabel(): string {
    const option = this.sortOptions().find((opt) => opt.value === this.sortBy());
    return option?.label || 'Project Number';
  }

  // Event handlers
  onViewModeChange(mode: 'grid' | 'list' | 'table'): void {
    this.viewModeChange.emit(mode);
  }

  onSearchInputChange(event: any): void {
    // Get value from the input element
    const value = (event.target as HTMLInputElement)?.value || '';
    const searchTerm = value.toLowerCase().trim();
    this.searchChange.emit(searchTerm);
  }

  toggleSortDropdown(): void {
    this.sortDropdownToggle.emit();
  }

  selectSort(value: string): void {
    this.sortSelect.emit(value);
  }

  toggleHideCompleted(): void {
    this.hideCompletedToggle.emit();
  }

  onFilterToolbarMouseLeave(): void {
    this.filterToolbarMouseLeave.emit();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // This will be handled by parent component
  }
}
