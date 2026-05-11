import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { ModusWcTextInput } from '@trimble-oss/moduswebcomponents-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { ActiveFiltersBarComponent } from './active-filters-bar/active-filters-bar.component';
import { FilterChipsSectionComponent } from './filter-chips-section/filter-chips-section.component';
import { FilterDateSectionComponent } from './filter-date-section/filter-date-section.component';
import {
  ActiveFilterChip,
  DateFilterChangeEvent,
  FilterChangeEvent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterSelectAllEvent,
  RangeFilterChangeEvent,
  SectionExpandedChangeEvent,
} from './filter-panel.models';
import { FilterRangeSectionComponent } from './filter-range-section/filter-range-section.component';
import { FilterSectionComponent } from './filter-section/filter-section.component';

@Component({
  selector: 'fabui-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcTextInput,
    ActiveFiltersBarComponent,
    FilterSectionComponent,
    FilterRangeSectionComponent,
    FilterDateSectionComponent,
    FilterChipsSectionComponent,
  ],
  templateUrl: './filter-panel.component.html',
  styleUrl: './filter-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterPanelComponent {
  readonly config = input.required<FilterPanelConfig>();
  readonly activeChips = input<ActiveFilterChip[]>([]);
  readonly searchTerm = input<string>('');

  readonly searchTermChange = output<string>();
  readonly filterChanged = output<FilterChangeEvent>();
  readonly selectAllChanged = output<FilterSelectAllEvent>();
  readonly rangeChanged = output<RangeFilterChangeEvent>();
  readonly dateChanged = output<DateFilterChangeEvent>();
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly clearAll = output<void>();
  readonly sectionExpandedChanged = output<SectionExpandedChangeEvent>();

  readonly localSearchTerm = signal<string>('');

  constructor() {
    effect(() => {
      this.localSearchTerm.set(this.searchTerm());
    });
  }

  readonly visibleSections = computed<FilterSectionConfig[]>(() => {
    const sections = this.config().sections;
    console.log('\nvisibleSections(). sections =', sections); //!MW!
    const search = this.localSearchTerm().toLowerCase().trim();

    if (!search || this.config().showMainSearch === false) {
      return sections.filter((section) => section.visible !== false);
    }

    return sections.filter((section) => {
      if (section.visible === false) {
        return false;
      }

      const titleMatch = section.title.toLowerCase().includes(search);
      const isOptionSection =
        !section.sectionType || section.sectionType === 'checkbox' || section.sectionType === 'chips';
      const optionMatch = isOptionSection
        ? section.options.some(
            (option) => option.label.toLowerCase().includes(search) || option.value.toLowerCase().includes(search)
          )
        : false;

      return titleMatch || optionMatch;
    });
  });

  readonly renderedSections = computed<FilterSectionConfig[]>(() => this.visibleSections());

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

  onRangeChanged(sectionId: string, event: { minValue: number | null; maxValue: number | null }): void {
    this.rangeChanged.emit({
      sectionId,
      minValue: event.minValue,
      maxValue: event.maxValue,
    });
  }

  onRangeCleared(sectionId: string): void {
    this.rangeChanged.emit({
      sectionId,
      minValue: null,
      maxValue: null,
    });
  }

  onDateChanged(sectionId: string, event: { dateFrom: string | null; dateTo: string | null }): void {
    this.dateChanged.emit({
      sectionId,
      dateFrom: event.dateFrom,
      dateTo: event.dateTo,
    });
  }

  onDateCleared(sectionId: string): void {
    this.dateChanged.emit({
      sectionId,
      dateFrom: null,
      dateTo: null,
    });
  }

  onSectionExpandedChanged(sectionId: string, expanded: boolean): void {
    this.sectionExpandedChanged.emit({ sectionId, expanded });
  }

}
