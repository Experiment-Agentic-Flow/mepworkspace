/**
 * Filters Tab Component
 * Main component for 3D model filtering with Simple and Smart modes
 */

import { Component, input, output, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  ModusWcButton, 
  ModusWcTextInput, 
  ModusWcBadge,
  ModusWcSelect 
} from '@trimble-oss/moduswebcomponents-angular';
import { ViewerElementInfo } from '@hcworkspace/fabui/shared/data-access';
import { FilterGroupComponent } from './filter-group/filter-group.component';
import { FilterRuleGroupComponent } from './filter-rule-group/filter-rule-group.component';
import { FilterQueryService } from './filter-query.service';
import {
  FilterMode,
  FilterGroup,
  FilterProperty,
  SmartFilterQuery,
  FilterRuleGroup,
  FilterRule,
  FilterPreset,
  AppliedFilters,
  LogicalOperator,
  FilterOperator,
  PropertyType
} from './filter.models';

@Component({
  selector: 'fabui-filters-tab',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcTextInput,
    ModusWcBadge,
    ModusWcSelect,
    FilterGroupComponent,
    FilterRuleGroupComponent
  ],
  templateUrl: './filters-tab.component.html',
  styleUrl: './filters-tab.component.scss'
})
export class FiltersTabComponent {
  // Inputs
  readonly elements = input<ViewerElementInfo[]>([]);
  readonly loading = input<boolean>(false);
  
  // Outputs
  readonly filtersApplied = output<string[]>(); // Element IDs that match filters
  readonly filtersCleared = output<void>();
  
  // Inject service
  private filterQueryService = new FilterQueryService();
  
  // Filter mode
  currentMode = signal<FilterMode>(FilterMode.SIMPLE);
  
  // Simple mode state
  filterGroups = signal<FilterGroup[]>([]);
  appliedFilters = signal<AppliedFilters>({});
  
  // Smart mode state
  availableProperties = signal<FilterProperty[]>([]);
  currentQuery = signal<SmartFilterQuery>(this.createEmptyQuery());
  
  // Saved presets
  savedPresets = signal<FilterPreset[]>([]);
  
  // UI state
  searchTerm = signal('');
  isApplying = signal(false);
  showPresets = signal(false);
  
  // Computed: Active filter count
  activeFilterCount = computed(() => {
    if (this.currentMode() === FilterMode.SIMPLE) {
      return Object.values(this.appliedFilters())
        .reduce((sum, values) => sum + values.length, 0);
    } else {
      return this.countRulesInQuery(this.currentQuery());
    }
  });
  
  // Computed: Filtered element count
  filteredElementCount = computed(() => {
    const elements = this.elements();
    if (elements.length === 0) return 0;
    
    if (this.currentMode() === FilterMode.SIMPLE) {
      const filters = this.appliedFilters();
      if (Object.keys(filters).length === 0) return elements.length;
      return this.filterQueryService.evaluateSimpleFilters(filters, elements).length;
    } else {
      const query = this.currentQuery();
      if (query.rootGroup.rules.length === 0 && !query.rootGroup.groups?.length) {
        return elements.length;
      }
      return this.filterQueryService.evaluateSmartQuery(query, elements).length;
    }
  });
  
  constructor() {
    // Initialize filter groups when elements change
    effect(() => {
      const elements = this.elements();
      if (elements.length > 0) {
        this.initializeFilters(elements);
      }
    });
    
    // Load saved presets from localStorage
    this.loadSavedPresets();
  }
  
  /**
   * Initialize filters from element properties
   */
  private initializeFilters(elements: ViewerElementInfo[]): void {
    // Extract unique properties and values
    const propertyMap = new Map<string, Set<string>>();
    
    elements.forEach(element => {
      // Extract common properties
      this.extractProperty(propertyMap, 'type', element.type);
      this.extractProperty(propertyMap, 'domain', element.domain);
      
      // Extract custom properties
      if (element.properties) {
        Object.entries(element.properties).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            this.extractProperty(propertyMap, key, String(value));
          }
        });
      }
    });
    
    // Build filter groups for simple mode
    this.buildSimpleFilterGroups(propertyMap);
    
    // Build available properties for smart mode
    this.buildSmartFilterProperties(propertyMap);
  }
  
  /**
   * Extract property value into map
   */
  private extractProperty(map: Map<string, Set<string>>, key: string, value: any): void {
    if (!value) return;
    
    if (!map.has(key)) {
      map.set(key, new Set());
    }
    map.get(key)!.add(String(value));
  }
  
  /**
   * Build simple filter groups
   */
  private buildSimpleFilterGroups(propertyMap: Map<string, Set<string>>): void {
    const groups: FilterGroup[] = [];
    
    // Define priority properties to show first
    const priorityProps = ['type', 'domain', 'category', 'material', 'size', 'status'];
    
    priorityProps.forEach(propKey => {
      if (propertyMap.has(propKey)) {
        groups.push(this.createFilterGroup(propKey, propertyMap.get(propKey)!));
      }
    });
    
    // Add remaining properties
    propertyMap.forEach((values, key) => {
      if (!priorityProps.includes(key)) {
        groups.push(this.createFilterGroup(key, values));
      }
    });
    
    this.filterGroups.set(groups);
  }
  
  /**
   * Create a filter group
   */
  private createFilterGroup(key: string, values: Set<string>): FilterGroup {
    const elements = this.elements();
    
    return {
      config: {
        id: key,
        label: this.formatLabel(key),
        icon: this.getIconForProperty(key),
        expanded: false, // Start collapsed
        searchable: values.size > 5,
        multiSelect: true
      },
      options: Array.from(values).sort().map(value => ({
        value,
        label: value,
        count: this.countElementsWithValue(elements, key, value),
        selected: false,
        disabled: false
      }))
    };
  }
  
  /**
   * Build smart filter properties
   */
  private buildSmartFilterProperties(propertyMap: Map<string, Set<string>>): void {
    const properties: FilterProperty[] = [];
    
    propertyMap.forEach((values, key) => {
      properties.push({
        key,
        label: this.formatLabel(key),
        type: this.inferPropertyType(values),
        values: this.inferPropertyType(values) === PropertyType.ENUM ? Array.from(values).sort() : undefined,
        icon: this.getIconForProperty(key)
      });
    });
    
    this.availableProperties.set(properties);
  }
  
  /**
   * Format property key as label
   */
  private formatLabel(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }
  
  /**
   * Get icon for property
   */
  private getIconForProperty(key: string): string {
    const iconMap: Record<string, string> = {
      'type': 'category',
      'domain': 'domain',
      'category': 'label',
      'material': 'texture',
      'size': 'straighten',
      'status': 'check_circle',
      'workPackage': 'work',
      'assembly': 'inventory_2'
    };
    return iconMap[key] || 'filter_alt';
  }
  
  /**
   * Infer property type from values
   */
  private inferPropertyType(values: Set<string>): PropertyType {
    if (values.size <= 20) {
      return PropertyType.ENUM; // Fixed list
    }
    
    // Check if all values are numeric
    const allNumeric = Array.from(values).every(v => !isNaN(Number(v)));
    if (allNumeric) {
      return PropertyType.NUMBER;
    }
    
    return PropertyType.STRING;
  }
  
  /**
   * Count elements with specific property value
   */
  private countElementsWithValue(elements: ViewerElementInfo[], key: string, value: string): number {
    return elements.filter(el => {
      const propValue = this.filterQueryService['getPropertyValue'](el, key);
      return String(propValue) === value;
    }).length;
  }
  
  /**
   * Count rules in query (recursive)
   */
  private countRulesInQuery(query: SmartFilterQuery): number {
    return this.countRulesInGroup(query.rootGroup);
  }
  
  private countRulesInGroup(group: FilterRuleGroup): number {
    let count = group.rules.length;
    if (group.groups) {
      count += group.groups.reduce((sum, g) => sum + this.countRulesInGroup(g), 0);
    }
    return count;
  }
  
  /**
   * Create empty smart query
   */
  private createEmptyQuery(): SmartFilterQuery {
    return {
      id: crypto.randomUUID(),
      rootGroup: {
        id: crypto.randomUUID(),
        operator: LogicalOperator.AND,
        rules: [],
        groups: []
      }
    };
  }
  
  /**
   * Switch filter mode
   */
  switchMode(mode: FilterMode): void {
    this.currentMode.set(mode);
  }
  
  /**
   * Switch to simple mode
   */
  switchToSimpleMode(): void {
    this.currentMode.set(FilterMode.SIMPLE);
  }
  
  /**
   * Switch to smart mode
   */
  switchToSmartMode(): void {
    this.currentMode.set(FilterMode.SMART);
  }
  
  /**
   * Check if in simple mode
   */
  isSimpleMode(): boolean {
    return this.currentMode() === FilterMode.SIMPLE;
  }
  
  /**
   * Check if in smart mode
   */
  isSmartMode(): boolean {
    return this.currentMode() === FilterMode.SMART;
  }
  
  /**
   * Toggle presets visibility
   */
  togglePresets(): void {
    this.showPresets.update(v => !v);
  }
  
  /**
   * Handle simple filter selection changed
   */
  onSimpleFilterChanged(filterKey: string, selectedValues: string[]): void {
    console.log(`🔍 [FILTERS-TAB] Filter "${filterKey}" changed to:`, selectedValues);
    this.appliedFilters.update(filters => ({
      ...filters,
      [filterKey]: selectedValues
    }));
    console.log(`🔍 [FILTERS-TAB] Applied filters:`, this.appliedFilters());
    console.log(`🔍 [FILTERS-TAB] Active filter count:`, this.activeFilterCount());
  }
  
  /**
   * Handle smart query changed
   */
  onSmartQueryChanged(changes: Partial<FilterRuleGroup>): void {
    this.currentQuery.update(query => ({
      ...query,
      rootGroup: { ...query.rootGroup, ...changes }
    }));
  }
  
  /**
   * Apply filters
   */
  applyFilters(): void {
    this.isApplying.set(true);
    
    const elements = this.elements();
    let filteredElements: ViewerElementInfo[] = [];
    
    if (this.currentMode() === FilterMode.SIMPLE) {
      filteredElements = this.filterQueryService.evaluateSimpleFilters(
        this.appliedFilters(),
        elements
      );
    } else {
      filteredElements = this.filterQueryService.evaluateSmartQuery(
        this.currentQuery(),
        elements
      );
    }
    
    const filteredIds = filteredElements.map(el => el.id);
    this.filtersApplied.emit(filteredIds);
    
    setTimeout(() => this.isApplying.set(false), 300);
  }
  
  /**
   * Clear all filters
   */
  clearFilters(): void {
    if (this.currentMode() === FilterMode.SIMPLE) {
      // Reset simple filters
      this.appliedFilters.set({});
      this.filterGroups.update(groups =>
        groups.map(group => ({
          ...group,
          options: group.options.map(opt => ({ ...opt, selected: false }))
        }))
      );
    } else {
      // Reset smart query
      this.currentQuery.set(this.createEmptyQuery());
    }
    
    this.filtersCleared.emit();
  }
  
  /**
   * Save current filters as preset
   */
  saveAsPreset(): void {
    const name = prompt('Enter a name for this filter preset:');
    if (!name) return;
    
    const preset: FilterPreset = {
      id: crypto.randomUUID(),
      name,
      mode: this.currentMode(),
      simpleFilters: this.currentMode() === FilterMode.SIMPLE ? this.appliedFilters() : undefined,
      smartQuery: this.currentMode() === FilterMode.SMART ? this.currentQuery() : undefined,
      isFavorite: false,
      createdAt: new Date()
    };
    
    this.savedPresets.update(presets => [...presets, preset]);
    this.persistPresets();
  }
  
  /**
   * Load preset
   */
  loadPreset(preset: FilterPreset): void {
    this.currentMode.set(preset.mode);
    
    if (preset.mode === FilterMode.SIMPLE && preset.simpleFilters) {
      this.appliedFilters.set(preset.simpleFilters);
      // Update filter group selections
      this.filterGroups.update(groups =>
        groups.map(group => ({
          ...group,
          options: group.options.map(opt => ({
            ...opt,
            selected: preset.simpleFilters?.[group.config.id]?.includes(opt.value) || false
          }))
        }))
      );
    } else if (preset.mode === FilterMode.SMART && preset.smartQuery) {
      this.currentQuery.set(preset.smartQuery);
    }
    
    this.applyFilters();
  }
  
  /**
   * Delete preset
   */
  deletePreset(presetId: string): void {
    this.savedPresets.update(presets =>
      presets.filter(p => p.id !== presetId)
    );
    this.persistPresets();
  }
  
  /**
   * Toggle preset favorite
   */
  togglePresetFavorite(presetId: string): void {
    this.savedPresets.update(presets =>
      presets.map(p =>
        p.id === presetId ? { ...p, isFavorite: !p.isFavorite } : p
      )
    );
    this.persistPresets();
  }
  
  /**
   * Persist presets to localStorage
   */
  private persistPresets(): void {
    try {
      localStorage.setItem(
        'fabui-filter-presets',
        JSON.stringify(this.savedPresets())
      );
    } catch (error) {
      console.warn('Failed to save filter presets:', error);
    }
  }
  
  /**
   * Load saved presets from localStorage
   */
  private loadSavedPresets(): void {
    try {
      const stored = localStorage.getItem('fabui-filter-presets');
      if (stored) {
        const presets = JSON.parse(stored);
        this.savedPresets.set(presets);
      }
    } catch (error) {
      console.warn('Failed to load filter presets:', error);
    }
  }
}
