/**
 * Generic Filter Panel Models
 * Configuration-based filter system for reusable filter panels
 */

// ============================================================================
// Filter Option Interface
// ============================================================================

/**
 * Represents a single filter option (checkbox item)
 */
export interface FilterOption {
  value: string;
  label: string;
  count?: number;      // Number of items matching this filter
  disabled?: boolean;  // Whether this option is disabled
}

// ============================================================================
// Filter Section Configuration
// ============================================================================

/** Section type - determines the UI rendered */
export type FilterSectionType = 'checkbox' | 'range' | 'date' | 'chips';

/** Mode for range input: simple (single min/max) or feet-inches (4 inputs) */
export type RangeInputMode = 'simple' | 'feet-inches';

/**
 * Configuration for a filter section (e.g., "Category", "Status", "Work Package")
 */
export interface FilterSectionConfig {
  /** Unique identifier for this filter section */
  id: string;
  
  /** Display title (e.g., "Category", "Status") */
  title: string;
  
  /** Section type - 'checkbox' (default) or 'range' */
  sectionType?: FilterSectionType;
  
  /** Available filter options for this section (checkbox type only) */
  options: FilterOption[];

  /** Preserve the provided option order instead of sorting alphabetically */
  preserveInputOrder?: boolean;
  
  /** Currently selected values (checkbox type only) */
  selectedValues: string[];
  
  /** Whether to show search input (auto-enabled if > 8 options) */
  showSearch?: boolean;
  
  /** Whether section is expanded by default */
  expanded?: boolean;
  
  /** Whether this section is visible (for conditional display) */
  visible?: boolean;
  
  /** Optional: Special handling for "unassigned" values */
  unassignedValue?: string; // e.g., '__unassigned__'
  includeUnassigned?: boolean; // Whether unassigned is selected
  
  // ---- Range section properties ----
  
  /** Minimum boundary value for range section */
  rangeMin?: number;
  
  /** Maximum boundary value for range section */
  rangeMax?: number;
  
  /** Current minimum value selected (null = no min filter) */
  currentMin?: number | null;
  
  /** Current maximum value selected (null = no max filter) */
  currentMax?: number | null;
  
  /** Unit label for range section (e.g., "ft", "mm", "$") */
  rangeUnit?: string;
  
  /** Step value for range inputs */
  rangeStep?: number;
  
  /** Input mode for range section: 'simple' (default) or 'feet-inches' */
  rangeMode?: RangeInputMode;
  
  // ---- Date section properties ----
  
  /** Current "from" date value (ISO string, null = no min date filter) */
  dateFrom?: string | null;
  
  /** Current "to" date value (ISO string, null = no max date filter) */
  dateTo?: string | null;
  
  /** Date format for display (e.g., 'mm/dd/yyyy' or 'dd/mm/yyyy'). Auto-detected based on locale if not provided. */
  dateFormat?: string;
  
  /** Label for the "from" date input (default: 'From') */
  dateFromLabel?: string;
  
  /** Label for the "to" date input (default: 'To') */
  dateToLabel?: string;
  
  // ---- Chips section properties ----
  
  /** Mode for chips: 'single' (one at a time) or 'multi' (multiple selection, default) */
  chipsMode?: 'single' | 'multi';
  
  /** Whether chips can be deselected (default: true) */
  chipsAllowDeselect?: boolean;
}

// ============================================================================
// Active Filter Chip Interface
// ============================================================================

/**
 * Represents an active filter displayed as a removable chip
 */
export interface ActiveFilterChip {
  id: string;           // Unique identifier (e.g., 'category-Pipe')
  sectionId: string;    // Filter section ID (e.g., 'category')
  value: string;        // Filter value (e.g., 'Pipe', 'pending')
  displayLabel: string; // Display text (e.g., 'Pipe', 'Pending')
  color?: string;       // Optional chip color based on category
}

// ============================================================================
// Filter Panel Configuration
// ============================================================================

/**
 * Complete configuration for a filter panel
 */
export interface FilterPanelConfig {
  /** Filter sections to display */
  sections: FilterSectionConfig[];
  
  /** Whether to show the active filters bar */
  showActiveFiltersBar?: boolean;
  
  /** Whether to show the filter summary header */
  showFilterSummary?: boolean;
  
  /** Whether to show the main search input */
  showMainSearch?: boolean;
  
  /** Placeholder text for main search */
  mainSearchPlaceholder?: string;
  
  /** Empty state message when no data available */
  emptyStateMessage?: string;
  emptyStateHint?: string;
  
  /** Custom chip color mapping by section ID */
  chipColors?: Record<string, string>;
  
  /** Custom display label formatter by section ID */
  labelFormatters?: Record<string, (value: string) => string>;
  
  /** Optional active filter chips to display (overrides computed chips from selectedValues) */
  activeChips?: ActiveFilterChip[];
  
  /** Quick filter buttons to display */
  quickFilters?: Array<{ id: string; label: string; icon?: string }>;
  
  /** Whether to show quick filters */
  showQuickFilters?: boolean;
  
  /** Whether to show filter presets */
  showFilterPresets?: boolean;
  
  /** Storage key for filter presets (default: 'filter-presets') */
  filterPresetsStorageKey?: string;
  
  /** Whether to enable batch/deferred mode (changes collected until Apply is clicked) */
  batchMode?: boolean;
  
  /** Label for the apply button in batch mode (default: 'Apply Filters') */
  applyButtonLabel?: string;
  
  /** Label for the cancel button in batch mode (default: 'Cancel') */
  cancelButtonLabel?: string;
}

// ============================================================================
// Filter Change Event
// ============================================================================

/**
 * Event emitted when a filter selection changes
 */
export interface FilterChangeEvent {
  sectionId: string;
  value: string;
  selected: boolean;
}

/**
 * Event emitted when select all/deselect all is triggered
 */
export interface FilterSelectAllEvent {
  sectionId: string;
  selectAll: boolean; // true = select all, false = deselect all
}

/**
 * Event emitted when a range filter changes
 */
export interface RangeFilterChangeEvent {
  sectionId: string;
  minValue: number | null;
  maxValue: number | null;
}

/**
 * Event emitted when a date filter changes
 */
export interface DateFilterChangeEvent {
  sectionId: string;
  dateFrom: string | null;
  dateTo: string | null;
}

/**
 * Event emitted when a filter section is expanded or collapsed
 */
export interface SectionExpandedChangeEvent {
  sectionId: string;
  expanded: boolean;
}

/**
 * Event emitted when filters are applied in batch mode
 * Contains all pending changes to apply at once
 */
export interface BatchFilterApplyEvent {
  /** All filter change events that were pending */
  filterChanges: FilterChangeEvent[];
  /** All select all events that were pending */
  selectAllChanges: FilterSelectAllEvent[];
  /** All range filter change events that were pending */
  rangeChanges?: RangeFilterChangeEvent[];
  /** All date filter change events that were pending */
  dateChanges?: DateFilterChangeEvent[];
}

// ============================================================================
// Validation
// ============================================================================

/**
 * Represents a validation error for a filter section
 */
export interface FilterValidationError {
  /** Section ID that has the validation error */
  sectionId: string;
  /** Error message to display */
  message: string;
}

/**
 * Event emitted when validation state changes for a range section
 */
export interface RangeValidationChangeEvent {
  /** Section ID */
  sectionId: string;
  /** Whether the range values are valid */
  isValid: boolean;
  /** Error message if invalid, null if valid */
  error: string | null;
}
