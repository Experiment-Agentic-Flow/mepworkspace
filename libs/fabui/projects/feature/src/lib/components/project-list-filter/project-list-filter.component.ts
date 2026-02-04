import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, input, InputSignal, output, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ModusWcButton, ModusWcCheckbox, ModusWcTextInput } from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-project-list-filter',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcButton, ModusWcCheckbox, ModusWcTextInput],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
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
  totalProjects: InputSignal<number> = input.required<number>();
  filteredCount: InputSignal<number> = input.required<number>();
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

  constructor(private translocoService: TranslocoService) {}

  // Get label for sort dropdown
  getDropdownSortLabel(): string {
    const option = this.sortOptions().find((opt) => opt.value === this.sortBy());
      return option ? option.label : this.translocoService.translate('projects.picklists.sortOptions.number') ;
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
