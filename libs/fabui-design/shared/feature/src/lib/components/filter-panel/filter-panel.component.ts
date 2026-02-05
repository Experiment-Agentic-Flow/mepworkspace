import { Component, input, output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcTextInputComponent, ModusWcButtonComponent } from '@hcworkspace/fabui-design/ui-components';
import { FilterSectionComponent } from './filter-section/filter-section.component';
import { FilterRangeSectionComponent } from './filter-range-section/filter-range-section.component';
import { FilterDateSectionComponent } from './filter-date-section/filter-date-section.component';
import { FilterChipsSectionComponent } from './filter-chips-section/filter-chips-section.component';
import { ActiveFiltersBarComponent } from './active-filters-bar/active-filters-bar.component';
import { FilterSummaryComponent } from './filter-summary/filter-summary.component';
import { QuickFiltersComponent } from './quick-filters/quick-filters.component';
import { FilterPresetsComponent } from './filter-presets/filter-presets.component';
import { 
  FilterPanelConfig, 
  FilterSectionConfig, 
  ActiveFilterChip,
  FilterChangeEvent,
  FilterSelectAllEvent,
  RangeFilterChangeEvent,
  DateFilterChangeEvent,
  BatchFilterApplyEvent,
  FilterValidationError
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
    ModusWcButtonComponent,
    FilterSectionComponent,
    FilterRangeSectionComponent,
    FilterDateSectionComponent,
    FilterChipsSectionComponent,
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
  
  // Optional input for applied active chips (bypasses config.activeChips and computed chips)
  // Use this when you want active filters bar to only show applied state (not pending selections)
  readonly appliedActiveChips = input<ActiveFilterChip[] | undefined>(undefined);
  
  // Outputs
  readonly filterChanged = output<FilterChangeEvent>();
  readonly selectAllChanged = output<FilterSelectAllEvent>();
  readonly rangeChanged = output<RangeFilterChangeEvent>();
  readonly dateChanged = output<DateFilterChangeEvent>();
  readonly chipRemoved = output<ActiveFilterChip>();
  readonly clearAll = output<void>();
  readonly quickFilterClicked = output<string>();
  readonly presetLoaded = output<Record<string, any>>();
  readonly presetSaved = output<{ name: string; filterState: Record<string, any> }>();
  readonly presetDeleted = output<string>();
  readonly filtersApplied = output<BatchFilterApplyEvent>();
  readonly filtersCancelled = output<void>();
  
  // Internal state
  readonly mainSearchTerm = signal<string>('');
  
  // Pending changes for batch mode
  readonly pendingFilterChanges = signal<FilterChangeEvent[]>([]);
  readonly pendingSelectAllChanges = signal<FilterSelectAllEvent[]>([]);
  readonly pendingRangeChanges = signal<RangeFilterChangeEvent[]>([]);
  readonly pendingDateChanges = signal<DateFilterChangeEvent[]>([]);
  
  // Validation errors from range sections
  readonly rangeValidationErrors = signal<Map<string, FilterValidationError>>(new Map());
  
  // Computed: Check if there are any validation errors
  readonly hasValidationErrors = computed(() => {
    return this.rangeValidationErrors().size > 0;
  });
  
  // Computed: Current filter state from config
  readonly currentConfig = computed(() => this.config());
  
  // Computed: Active filter chips
  // Priority: 1. appliedActiveChips input, 2. config.activeChips, 3. computed from selectedValues
  readonly activeChips = computed<ActiveFilterChip[]>(() => {
    // First priority: use appliedActiveChips input if provided (separate from config)
    const appliedChips = this.appliedActiveChips();
    if (appliedChips !== undefined) {
      return appliedChips;
    }
    
    const config = this.currentConfig();
    
    // Second priority: use activeChips from config if provided
    if (config.activeChips !== undefined) {
      return config.activeChips;
    }
    
    // Third priority: compute from selectedValues (for backward compatibility)
    const chips: ActiveFilterChip[] = [];
    
    config.sections.forEach(section => {
      // Handle range sections
      if (section.sectionType === 'range') {
        if (section.currentMin !== null || section.currentMax !== null) {
          let displayLabel: string;
          let valueStr: string;
          
          if (section.rangeMode === 'feet-inches') {
            // Format as feet-inches
            const formatFeetInches = (val: number | null | undefined): string => {
              if (val === null || val === undefined) return '*';
              const feet = Math.floor(val);
              const inches = Math.round((val - feet) * 12);
              return `${feet}' ${inches}"`;
            };
            const minLabel = formatFeetInches(section.currentMin);
            const maxLabel = formatFeetInches(section.currentMax);
            displayLabel = `${section.title}: ${minLabel} - ${maxLabel}`;
            valueStr = `${section.currentMin ?? '*'}-${section.currentMax ?? '*'}`;
          } else {
            // Simple format
            const minLabel = section.currentMin !== null ? section.currentMin.toString() : '*';
            const maxLabel = section.currentMax !== null ? section.currentMax.toString() : '*';
            const unit = section.rangeUnit ? ` ${section.rangeUnit}` : '';
            displayLabel = `${section.title}: ${minLabel} - ${maxLabel}${unit}`;
            valueStr = `${minLabel}-${maxLabel}`;
          }
          
          chips.push({
            id: `${section.id}-range`,
            sectionId: section.id,
            value: valueStr,
            displayLabel,
            color: config.chipColors?.[section.id] || 'tertiary'
          });
        }
        return;
      }
      
      // Handle date sections
      if (section.sectionType === 'date') {
        if (section.dateFrom || section.dateTo) {
          const formatDate = (dateStr: string | null | undefined): string => {
            if (!dateStr) return '*';
            try {
              const date = new Date(dateStr);
              return date.toLocaleDateString();
            } catch {
              return dateStr;
            }
          };
          
          const fromLabel = formatDate(section.dateFrom);
          const toLabel = formatDate(section.dateTo);
          const displayLabel = `${section.title}: ${fromLabel} - ${toLabel}`;
          const valueStr = `${section.dateFrom ?? '*'}-${section.dateTo ?? '*'}`;
          
          chips.push({
            id: `${section.id}-date`,
            sectionId: section.id,
            value: valueStr,
            displayLabel,
            color: config.chipColors?.[section.id] || 'tertiary'
          });
        }
        return;
      }
      
      // Handle checkbox and chips sections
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
  
  // Computed: Visible sections based on main search (uses displaySections which includes pending changes)
  readonly visibleSections = computed(() => {
    const sections = this.displaySections();
    const config = this.currentConfig();
    const search = this.mainSearchTerm().toLowerCase().trim();
    
    if (!search || !config.showMainSearch) {
      return sections.map(s => ({ ...s, visible: s.visible !== false }));
    }
    
    // Filter sections based on search term - hide sections with no matching options
    return sections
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
    return config.sections.some(s => s.sectionType === 'range' || s.options.length > 0);
  });
  
  // Computed: Has any active filters
  readonly hasActiveFilters = computed(() => {
    return this.activeChips().length > 0;
  });
  
  // Computed: Check if batch mode is enabled
  readonly isBatchMode = computed(() => {
    return this.currentConfig().batchMode === true;
  });
  
  // Computed: Check if there are pending changes in batch mode
  readonly hasPendingChanges = computed(() => {
    if (!this.isBatchMode()) {
      return false;
    }
    return this.pendingFilterChanges().length > 0 || 
           this.pendingSelectAllChanges().length > 0 ||
           this.pendingRangeChanges().length > 0 ||
           this.pendingDateChanges().length > 0;
  });
  
  // Computed: Sections to display (uses pending state in batch mode, otherwise config)
  readonly displaySections = computed(() => {
    const config = this.currentConfig();
    
    if (!this.isBatchMode()) {
      return config.sections;
    }
    
    // In batch mode, merge pending changes with config
    const pendingChanges = this.pendingFilterChanges();
    const pendingSelectAll = this.pendingSelectAllChanges();
    
    // Build maps for efficient lookup
    const sectionSelectAllMap = new Map<string, boolean>();
    pendingSelectAll.forEach(change => {
      sectionSelectAllMap.set(change.sectionId, change.selectAll);
    });
    
    const sectionChangesMap = new Map<string, Map<string, boolean>>();
    pendingChanges.forEach(change => {
      if (!sectionChangesMap.has(change.sectionId)) {
        sectionChangesMap.set(change.sectionId, new Map());
      }
      sectionChangesMap.get(change.sectionId)!.set(change.value, change.selected);
    });
    
    // Apply changes to sections
    return config.sections.map(section => {
      const sectionId = section.id;
      const hasSelectAll = sectionSelectAllMap.has(sectionId);
      const hasChanges = sectionChangesMap.has(sectionId);
      
      if (!hasSelectAll && !hasChanges) {
        return section; // No pending changes for this section
      }
      
      let newSelectedValues: string[];
      
      // Apply select all changes first (they override individual changes)
      if (hasSelectAll) {
        const selectAll = sectionSelectAllMap.get(sectionId)!;
        if (selectAll) {
          // Select all options
          newSelectedValues = section.options.map(opt => opt.value);
          // Include unassigned if applicable
          if (section.unassignedValue && section.includeUnassigned) {
            if (!newSelectedValues.includes(section.unassignedValue)) {
              newSelectedValues.push(section.unassignedValue);
            }
          }
        } else {
          // Deselect all
          newSelectedValues = [];
        }
      } else {
        // Start with current selected values
        newSelectedValues = [...section.selectedValues];
      }
      
      // Apply individual filter changes
      if (hasChanges) {
        const changes = sectionChangesMap.get(sectionId)!;
        changes.forEach((selected, value) => {
          if (selected) {
            // Add to selection if not already present
            if (!newSelectedValues.includes(value)) {
              newSelectedValues.push(value);
            }
          } else {
            // Remove from selection
            newSelectedValues = newSelectedValues.filter(v => v !== value);
          }
        });
      }
      
      return {
        ...section,
        selectedValues: newSelectedValues
      };
    });
  });
  
  // Event handlers
  onSectionFilterChange(sectionId: string, value: string, selected: boolean): void {
    const changeEvent: FilterChangeEvent = { sectionId, value, selected };
    
    // Always emit immediately for reactive UI updates (cascading filters)
    this.filterChanged.emit(changeEvent);
    
    if (this.isBatchMode()) {
      // Also store pending change for batch apply
      const current = this.pendingFilterChanges();
      // Remove any existing change for this section+value, then add new one
      const filtered = current.filter(
        c => !(c.sectionId === sectionId && c.value === value)
      );
      this.pendingFilterChanges.set([...filtered, changeEvent]);
    }
  }
  
  onSectionSelectAll(sectionId: string, selectAll: boolean): void {
    const selectAllEvent: FilterSelectAllEvent = { sectionId, selectAll };
    
    // Always emit immediately for reactive UI updates (cascading filters)
    this.selectAllChanged.emit(selectAllEvent);
    
    if (this.isBatchMode()) {
      // Also store pending change for batch apply
      const current = this.pendingSelectAllChanges();
      // Remove any existing change for this section, then add new one
      const filtered = current.filter(c => c.sectionId !== sectionId);
      this.pendingSelectAllChanges.set([...filtered, selectAllEvent]);
    }
  }
  
  onSectionRangeChange(sectionId: string, minValue: number | null, maxValue: number | null): void {
    const rangeEvent: RangeFilterChangeEvent = { sectionId, minValue, maxValue };
    
    // Always emit immediately for reactive UI updates (cascading filters)
    this.rangeChanged.emit(rangeEvent);
    
    if (this.isBatchMode()) {
      // Also store pending change for batch apply
      const current = this.pendingRangeChanges();
      // Remove any existing change for this section, then add new one
      const filtered = current.filter(c => c.sectionId !== sectionId);
      this.pendingRangeChanges.set([...filtered, rangeEvent]);
    }
  }
  
  onSectionClearRange(sectionId: string): void {
    this.onSectionRangeChange(sectionId, null, null);
  }
  
  onSectionDateChange(sectionId: string, dateFrom: string | null, dateTo: string | null): void {
    const dateEvent: DateFilterChangeEvent = { sectionId, dateFrom, dateTo };
    
    // Always emit immediately for reactive UI updates
    this.dateChanged.emit(dateEvent);
    
    if (this.isBatchMode()) {
      // Also store pending change for batch apply
      const current = this.pendingDateChanges();
      // Remove any existing change for this section, then add new one
      const filtered = current.filter(c => c.sectionId !== sectionId);
      this.pendingDateChanges.set([...filtered, dateEvent]);
    }
  }
  
  onSectionClearDate(sectionId: string): void {
    this.onSectionDateChange(sectionId, null, null);
  }
  
  // Handle validation state changes from range sections
  onRangeValidationChange(sectionId: string, isValid: boolean, error: string | null): void {
    const current = new Map(this.rangeValidationErrors());
    
    if (isValid) {
      // Remove error for this section if it was previously invalid
      current.delete(sectionId);
    } else if (error) {
      // Add/update error for this section
      current.set(sectionId, { sectionId, message: error });
    }
    
    this.rangeValidationErrors.set(current);
  }
  
  // Apply pending filters in batch mode
  onApplyFilters(): void {
    if (!this.isBatchMode()) {
      return;
    }
    
    const filterChanges = [...this.pendingFilterChanges()];
    const selectAllChanges = [...this.pendingSelectAllChanges()];
    const rangeChanges = [...this.pendingRangeChanges()];
    const dateChanges = [...this.pendingDateChanges()];
    
    // Emit batch event
    this.filtersApplied.emit({
      filterChanges,
      selectAllChanges,
      rangeChanges,
      dateChanges
    });
    
    // Clear pending changes
    this.pendingFilterChanges.set([]);
    this.pendingSelectAllChanges.set([]);
    this.pendingRangeChanges.set([]);
    this.pendingDateChanges.set([]);
  }
  
  // Cancel pending filters in batch mode
  onCancelChanges(): void {
    if (!this.isBatchMode()) {
      return;
    }
    
    // Clear pending changes
    this.pendingFilterChanges.set([]);
    this.pendingSelectAllChanges.set([]);
    this.pendingRangeChanges.set([]);
    this.pendingDateChanges.set([]);
    
    // Emit cancel event
    this.filtersCancelled.emit();
  }
  
  onChipRemoved(chip: ActiveFilterChip): void {
    // Check if this is a range chip (id ends with '-range')
    const isRangeChip = chip.id.endsWith('-range');
    
    // Always emit chipRemoved so parent can handle immediate application
    // (Chip removal should apply immediately without requiring "Apply Filters")
    this.chipRemoved.emit(chip);
    
    if (this.isBatchMode()) {
      if (isRangeChip) {
        // In batch mode, also clear the range in pending state
        this.onSectionClearRange(chip.sectionId);
      } else {
        // In batch mode, also update the pending filter state
        this.onSectionFilterChange(chip.sectionId, chip.value, false);
      }
    }
  }
  
  onClearAllFilters(): void {
    if (this.isBatchMode()) {
      // In batch mode, clear all pending changes first
      this.pendingFilterChanges.set([]);
      this.pendingSelectAllChanges.set([]);
      this.pendingRangeChanges.set([]);
      // Also emit clearAll to clear the applied filters
      this.clearAll.emit();
    } else {
      // In live mode, emit immediately
      this.clearAll.emit();
    }
  }
  
  onMainSearchChange(value: string): void {
    this.mainSearchTerm.set(value);
  }
}
