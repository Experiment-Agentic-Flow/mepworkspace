import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal } from '@angular/core';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui/shared/ui-components';
import { TranslocoModule } from '@jsverse/transloco';
import { ActiveFiltersBarComponent } from './active-filters-bar/active-filters-bar.component';
import { FilterDateSectionComponent } from './filter-date-section/filter-date-section.component';
import {
  ActiveFilterChip,
  DateFilterChangeEvent,
  FilterChangeEvent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterSelectAllEvent,
} from './filter-panel.models';
import { FilterSectionComponent } from './filter-section/filter-section.component';

export interface FilterPanelDateSection {
  id: string;
  title: string;
  dateFrom: string | null;
  dateTo: string | null;
  expanded?: boolean;
}

@Component({
  selector: 'fabui-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcTextInputComponent,
    ActiveFiltersBarComponent,
    FilterSectionComponent,
    FilterDateSectionComponent,
  ],
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
})
export class FilterPanelComponent {
  readonly config = input.required<FilterPanelConfig>();
  readonly activeChips = input<ActiveFilterChip[]>([]);
  readonly searchTerm = input<string>('');
  readonly dateSection = input<FilterPanelDateSection | null>(null);
  readonly dateSectionAfterSectionId = input<string | null>(null); // Use this to determine where to insert the date section, if not provided it will be shown at the end

  readonly searchTermChange = output<string>();
  readonly filterChanged = output<FilterChangeEvent>();
  readonly selectAllChanged = output<FilterSelectAllEvent>();
  readonly dateChanged = output<DateFilterChangeEvent>();
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly clearAll = output<void>();

  readonly localSearchTerm = signal<string>('');

  constructor() {
    effect(() => {
      this.localSearchTerm.set(this.searchTerm());
    });
  }

  readonly visibleSections = computed<FilterSectionConfig[]>(() => {
    const sections = this.config().sections;
    const search = this.localSearchTerm().toLowerCase().trim();

    if (!search || this.config().showMainSearch === false) {
      return sections.filter((section) => section.visible !== false);
    }

    return sections.filter((section) => {
      if (section.visible === false) {
        return false;
      }

      const titleMatch = section.title.toLowerCase().includes(search);
      const optionMatch = section.options.some(
        (option) => option.label.toLowerCase().includes(search) || option.value.toLowerCase().includes(search)
      );

      return titleMatch || optionMatch;
    });
  });

  readonly dateInsertIndex = computed<number>(() => {
    const afterSectionId = this.dateSectionAfterSectionId();
    if (!afterSectionId) {
      return -1;
    }

    return this.visibleSections().findIndex((section) => section.id === afterSectionId);
  });

  readonly sectionsBeforeDate = computed<FilterSectionConfig[]>(() => {
    const sections = this.visibleSections();
    const dateInsertIndex = this.dateInsertIndex();

    if (dateInsertIndex < 0) {
      return sections;
    }

    return sections.slice(0, dateInsertIndex + 1);
  });

  readonly sectionsAfterDate = computed<FilterSectionConfig[]>(() => {
    const sections = this.visibleSections();
    const dateInsertIndex = this.dateInsertIndex();

    if (dateInsertIndex < 0) {
      return [];
    }

    return sections.slice(dateInsertIndex + 1);
  });

  readonly showDateBetweenSections = computed(() => this.showDateSection() && this.dateInsertIndex() >= 0);

  readonly showDateAtEnd = computed(() => this.showDateSection() && this.dateInsertIndex() < 0);

  readonly showDateSection = computed(() => {
    const section = this.dateSection();
    if (!section) {
      return false;
    }

    const search = this.localSearchTerm().toLowerCase().trim();
    if (!search || this.config().showMainSearch === false) {
      return true;
    }

    return section.title.toLowerCase().includes(search) || 'date'.includes(search);
  });

  onSearchTermChanged(value: string): void {
    this.localSearchTerm.set(value);
    this.searchTermChange.emit(value);
  }

  onSelectionChanged(sectionId: string, event: { value: string; selected: boolean }): void {
    this.filterChanged.emit({
      sectionId,
      value: event.value,
      selected: event.selected,
    });
  }

  onSelectAll(sectionId: string, selectAll: boolean): void {
    this.selectAllChanged.emit({
      sectionId,
      selectAll,
    });
  }

  onDateChanged(event: { dateFrom: string | null; dateTo: string | null }): void {
    const section = this.dateSection();
    if (!section) {
      return;
    }

    this.dateChanged.emit({
      sectionId: section.id,
      dateFrom: event.dateFrom,
      dateTo: event.dateTo,
    });
  }

  onDateCleared(): void {
    const section = this.dateSection();
    if (!section) {
      return;
    }

    this.dateChanged.emit({
      sectionId: section.id,
      dateFrom: null,
      dateTo: null,
    });
  }
}
