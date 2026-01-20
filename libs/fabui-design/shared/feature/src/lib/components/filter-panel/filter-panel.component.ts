import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent } from '@hcworkspace/fabui-design/ui-components';
import { FilterSectionComponent } from './filter-section/filter-section.component';
import { ActiveFiltersBarComponent } from './active-filters-bar/active-filters-bar.component';
import { FilterSummaryComponent } from './filter-summary/filter-summary.component';
import { QuickFiltersComponent } from './quick-filters/quick-filters.component';
import { FilterPresetsComponent } from './filter-presets/filter-presets.component';
import { 
  FilterPanelConfig, 
  FilterSectionConfig, 
  ActiveFilterChip,
  FilterChangeEvent,
  FilterSelectAllEvent
} from './filter-panel.models';

/**
 * Generic, reusable filter panel component
 * 
 * Usage:
 * ```typescript
 * const config: FilterPanelConfig = {
 *   sections: [
 *     {
 *       id: 'category',
 *       title: 'Category',
 *       options: [{ value: 'pipe', label: 'Pipe', count: 10 }],
 *       selectedValues: []
 *     }
 *   ],
 *   showActiveFiltersBar: true,
 *   showMainSearch: true
 * };
 * ```
 * 
 * ```html
 * <fabui-filter-panel
 *   [config]="config"
 *   (filterChanged)="onFilterChange($event)"
 *   (selectAllChanged)="onSelectAll($event)">
 * </fabui-filter-panel>
 * ```
 */
@Component({
  selector: 'fabui-filter-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcTextInputComponent,
    FilterSectionComponent,
    ActiveFiltersBarComponent,
    FilterSummaryComponent,
    QuickFiltersComponent,
    FilterPresetsComponent
  ],
  templateUrl: './filter-panel.component.html',
  styleUrls: ['./filter-panel.component.scss']
})
export class FilterPanelComponent {
  // Inputs
  readonly config = input.required<FilterPanelConfig>();
  
  // Outputs
  readonly filterChanged = output<FilterChangeEvent>();
  readonly selectAllChanged = output<FilterSelectAllEvent>();
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly clearAll = output<void>();
  readonly quickFilterClicked = output<string>();
  readonly presetLoaded = output<Record<string, any>>();
  readonly presetSaved = output<{ name: string; filterState: Record<string, any> }>();
  readonly presetDeleted = output<string>();
  
  // Internal state
  readonly mainSearchTerm = signal<string>('');
  
  // Computed: Current filter state from config
  readonly currentConfig = computed(() => this.config());
  
  // Computed: Active filter chips
  readonly activeChips = computed<ActiveFilterChip[]>(() => {
    const config = this.currentConfig();
    const chips: ActiveFilterChip[] = [];
    
    config.sections.forEach(section => {
      section.selectedValues.forEach(value => {
        // Skip unassigned if it's handled separately
        if (section.unassignedValue && value === section.unassignedValue) {
          return;
        }
        
        const option = section.options.find(opt => opt.value === value);
        const displayLabel = option?.label || value;
        
        // Apply custom formatter if available
        const formatter = config.labelFormatters?.[section.id];
        const finalLabel = formatter ? formatter(displayLabel) : displayLabel;
        
        chips.push({
          id: `${section.id}-${value}`,
          sectionId: section.id,
          value: value,
          displayLabel: finalLabel,
          color: config.chipColors?.[section.id] || 'tertiary'
        });
      });
      
      // Handle unassigned separately if needed
      if (section.includeUnassigned && section.unassignedValue) {
        chips.push({
          id: `${section.id}-unassigned`,
          sectionId: section.id,
          value: section.unassignedValue,
          displayLabel: 'Unassigned',
          color: config.chipColors?.[section.id] || 'tertiary'
        });
      }
    });
    
    return chips;
  });
  
  // Computed: Visible sections based on main search
  readonly visibleSections = computed(() => {
    const config = this.currentConfig();
    const search = this.mainSearchTerm().toLowerCase().trim();
    
    if (!search || !config.showMainSearch) {
      return config.sections.map(s => ({ ...s, visible: s.visible !== false }));
    }
    
    // Filter sections based on search term - hide sections with no matching options
    return config.sections
      .map((section): FilterSectionConfig | null => {
        // Check if section should be visible based on original visibility
        if (section.visible === false) {
          return null; // Already hidden, skip
        }
        
        const titleMatch = section.title.toLowerCase().includes(search);
        const matchingOptions = section.options.filter(opt => 
          opt.label.toLowerCase().includes(search) ||
          opt.value.toLowerCase().includes(search)
        );
        const hasMatchingOptions = matchingOptions.length > 0;
        
        // Hide section if neither title nor options match
        if (!titleMatch && !hasMatchingOptions) {
          return null; // Mark for filtering out
        }
        
        const result: FilterSectionConfig = {
          ...section,
          visible: true,
          // If title matches, show all options; if only options match, show filtered options
          options: titleMatch ? section.options : matchingOptions
        };
        return result;
      })
      .filter((section): section is FilterSectionConfig => section !== null);
  });
  
  // Computed: Has any data to show
  readonly hasData = computed(() => {
    const config = this.currentConfig();
    return config.sections.some(s => s.options.length > 0);
  });
  
  // Computed: Has any active filters
  readonly hasActiveFilters = computed(() => {
    return this.activeChips().length > 0;
  });
  
  // Event handlers
  onSectionFilterChange(sectionId: string, value: string, selected: boolean): void {
    this.filterChanged.emit({ sectionId, value, selected });
  }
  
  onSectionSelectAll(sectionId: string, selectAll: boolean): void {
    this.selectAllChanged.emit({ sectionId, selectAll });
  }
  
  onChipRemoved(chip: ActiveFilterChip): void {
    this.chipRemoved.emit(chip);
  }
  
  onClearAllFilters(): void {
    this.clearAll.emit();
  }
  
  onMainSearchChange(value: string): void {
    this.mainSearchTerm.set(value);
  }
}
