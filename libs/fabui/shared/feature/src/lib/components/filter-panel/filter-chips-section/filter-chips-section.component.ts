import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import {
  ModusWcButtonComponent,
  ModusWcChipComponent,
  ModusWcCollapseComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui/shared/ui-components';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { FilterOption } from '../filter-panel.models';

/**
 * Reusable filter chips section component
 * Displays a collapsible section with selectable chips for filtering
 *
 * Features:
 * - Chips can be highlighted (active) or unhighlighted
 * - Supports single-select or multi-select mode
 * - Optional search for filtering available chips
 * - Visual indicator (●) when any chips are selected
 * - Optional counts displayed on each chip
 */
@Component({
  selector: 'fabui-filter-chips-section',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcChipComponent,
    ModusWcButtonComponent,
    ModusWcCollapseComponent,
    ModusWcTextInputComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './filter-chips-section.component.html',
  styleUrls: ['./filter-chips-section.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterChipsSectionComponent {
  private readonly translocoService = inject(TranslocoService);

  // Inputs
  readonly title = input<string>('');
  readonly options = input<FilterOption[]>([]);
  readonly selectedValues = input<string[]>([]);
  readonly showSearch = input<boolean>(false);
  readonly expanded = input<boolean>(true);
  readonly mode = input<'single' | 'multi'>('multi');
  readonly allowDeselect = input<boolean>(true);
  readonly chipSize = input<'sm' | 'md' | 'lg'>('sm');
  readonly chipVariant = input<'filled' | 'outline'>('outline');

  // Outputs
  readonly selectionChanged = output<{ value: string; selected: boolean }>();
  readonly selectAll = output<void>();
  readonly deselectAll = output<void>();

  // Internal state
  private readonly searchTermValue = signal<string>('');

  // Computed: has active filter
  readonly hasActiveFilter = computed(() => {
    return this.selectedValues().length > 0;
  });

  // Computed: filtered options based on search
  readonly filteredOptions = computed(() => {
    const opts = this.options();
    const search = this.searchTermValue().toLowerCase().trim();

    if (!search) {
      return opts;
    }

    return opts.filter((opt) => opt.label.toLowerCase().includes(search) || opt.value.toLowerCase().includes(search));
  });

  // Computed: all selected (in filtered options)
  readonly allSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();

    if (filtered.length === 0) return false;

    return filtered.every((opt) => selected.includes(opt.value));
  });

  // Computed: some selected (but not all, in filtered options)
  readonly someSelected = computed(() => {
    const filtered = this.filteredOptions();
    const selected = this.selectedValues();

    if (filtered.length === 0) return false;

    const selectedCount = filtered.filter((opt) => selected.includes(opt.value)).length;
    return selectedCount > 0 && selectedCount < filtered.length;
  });

  // Computed: none selected
  readonly noneSelected = computed(() => {
    return this.selectedValues().length === 0;
  });

  // Computed: selection summary text
  readonly selectionSummary = computed(() => {
    const count = this.selectedValues().length;
    const total = this.options().length;

    if (count === 0) {
      return this.translocoService.translate('sharedComponents.noneSelected');
    }

    if (count === total) {
      return this.translocoService.translate('sharedComponents.allSelected');
    }

    return (
      `${count} ${this.translocoService.translate('sharedComponents.lowerCase.of')} ${total} ` +
      `${this.translocoService.translate('sharedComponents.lowerCase.selected')}`
    );
  });

  /**
   * Check if an option is selected
   */
  isSelected(value: string): boolean {
    return this.selectedValues().includes(value);
  }

  /**
   * Get display label for chip (with optional count)
   */
  getChipLabel(option: FilterOption): string {
    if (option.count !== undefined) {
      return `${option.label} (${option.count})`;
    }
    return option.label;
  }

  /**
   * Handle chip click - toggle selection
   */
  onChipClick(option: FilterOption): void {
    if (option.disabled) {
      return;
    }

    const isCurrentlySelected = this.isSelected(option.value);

    // In single mode, deselect all others first
    if (this.mode() === 'single' && !isCurrentlySelected) {
      // Deselect all currently selected
      this.selectedValues().forEach((val) => {
        this.selectionChanged.emit({ value: val, selected: false });
      });
    }

    // Check if deselection is allowed
    if (isCurrentlySelected && !this.allowDeselect()) {
      return;
    }

    // Toggle the clicked chip
    this.selectionChanged.emit({
      value: option.value,
      selected: !isCurrentlySelected,
    });
  }

  /**
   * Handle select all click
   */
  onSelectAll(): void {
    this.selectAll.emit();
  }

  /**
   * Handle deselect all (clear) click
   */
  onDeselectAll(): void {
    this.deselectAll.emit();
  }

  /**
   * Handle search input change
   */
  onSearchChange(value: string): void {
    this.searchTermValue.set(value);
  }

  /**
   * Handle collapse expanded change
   */
  onExpandedChange(event: CustomEvent<{ expanded: boolean }>): void {
    // The collapse component handles its own state
  }

  /**
   * Get search term for template
   */
  readonly searchTerm = computed(() => this.searchTermValue());
}
