import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcButton,
  ModusWcCheckbox,
  ModusWcCollapse,
  ModusWcTextInput,
} from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { FilterOption } from '../filter-panel.models';

/**
 * Reusable filter section component
 * Displays a collapsible section with checkboxes for filtering
 */
@Component({
  selector: 'fabui-filter-section',
  standalone: true,
  imports: [CommonModule, TranslocoModule, ModusWcCheckbox, ModusWcTextInput, ModusWcButton, ModusWcCollapse],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './filter-section.component.html',
  styleUrls: ['./filter-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterSectionComponent {
  // Inputs
  readonly title = input<string>('');
  readonly options = input<FilterOption[]>([]);
  readonly selectedValues = input<string[]>([]);
  readonly preserveInputOrder = input<boolean>(false);
  readonly showSearch = input<boolean>(false); // Only show search if > 8 items
  readonly expanded = input<boolean>(true); // Default to expanded

  // Outputs
  readonly selectionChanged = output<{ value: string; selected: boolean }>();
  readonly selectAll = output<void>();
  readonly deselectAll = output<void>();
  readonly expandedChanged = output<boolean>();

  // Internal state
  searchTerm = signal<string>('');

  // Computed filtered options based on search, sorted alphabetically by label with blank-value option first
  readonly filteredOptions = computed(() => {
    const opts = this.options();
    const search = this.searchTerm().toLowerCase().trim();
    const filteredOptions = !search
      ? opts
      : opts.filter((opt) => opt.label.toLowerCase().includes(search) || opt.value.toLowerCase().includes(search));

    return this.orderOptions(filteredOptions);
  });

  private orderOptions(options: FilterOption[]): FilterOption[] {
    const preserveInputOrder = this.preserveInputOrder();
    const blankValueOptions = options.filter((option) => option.value === '');
    const remainingOptions = options.filter((option) => option.value !== '');

    if (preserveInputOrder) {
      return [...blankValueOptions, ...remainingOptions];
    }

    return [
      ...blankValueOptions,
      ...remainingOptions.sort((left, right) => left.label.localeCompare(right.label)),
    ];
  }

  // Computed: all selected
  readonly allSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();

    if (filtered.length === 0) return false;

    return filtered.every((opt) => selected.includes(opt.value));
  });

  // Computed: some selected
  readonly someSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();

    if (filtered.length === 0) return false;

    const selectedCount = filtered.filter((opt) => selected.includes(opt.value)).length;
    return selectedCount > 0 && selectedCount < filtered.length;
  });

  // Computed: has active filter (any options are selected)
  readonly hasActiveFilter = computed(() => {
    const selected = this.selectedValues();

    // Show dot when any options are selected
    return selected.length > 0;
  });

  onItemClick(value: string): void {
    // Toggle the checkbox when item is clicked
    if (this.options().find((opt) => opt.value === value)?.disabled) {
      return; // Don't toggle if disabled
    }
    const isSelected = this.isOptionSelected(value);
    this.selectionChanged.emit({ value, selected: !isSelected });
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
    this.expandedChanged.emit(event.detail?.expanded ?? false);
  }

  isOptionSelected(value: string): boolean {
    return this.selectedValues().includes(value);
  }
}
