# Filter Panel Component

A reusable, configuration-based filter panel component that can be used in side panels, modals, or any container. Provides a consistent filtering UI across different pages and contexts.

## Features

- ✅ **Configuration-based** - Define filter sections via configuration object
- ✅ **Reusable** - Works in side panels, modals, or any container
- ✅ **Active Filters Bar** - Shows removable chips for active filters
- ✅ **Search** - Built-in search for filtering options and sections
- ✅ **Collapsible Sections** - Expandable/collapsible filter groups
- ✅ **Select All/Deselect All** - Quick actions for each section
- ✅ **Dark Mode Support** - Full dark mode styling
- ✅ **Type-safe** - Full TypeScript support
- ✅ **Multiple Section Types** - Checkbox, Range, Date, and Chips variants

## Installation

The component is part of the `@hcworkspace/fabui-design/shared/feature` library:

```typescript
import { 
  FilterPanelComponent,
  FilterPanelConfig,
  FilterSectionConfig,
  FilterChangeEvent,
  FilterSelectAllEvent,
  ActiveFilterChip
} from '@hcworkspace/fabui-design/shared/feature';
```

## Basic Usage

### 1. Define Filter Configuration

```typescript
import { Component, signal } from '@angular/core';
import { FilterPanelConfig, FilterSectionConfig } from '@hcworkspace/fabui-design/shared/feature';

@Component({
  selector: 'my-component',
  template: `
    <div class="side-panel">
      <fabui-filter-panel
        [config]="filterConfig()"
        (filterChanged)="onFilterChange($event)"
        (selectAllChanged)="onSelectAll($event)"
        (chipRemoved)="onChipRemoved($event)"
        (clearAll)="onClearAll()">
      </fabui-filter-panel>
    </div>
  `
})
export class MyComponent {
  // Filter configuration
  filterConfig = signal<FilterPanelConfig>({
    sections: [
      {
        id: 'category',
        title: 'Category',
        options: [
          { value: 'pipe', label: 'Pipe', count: 10 },
          { value: 'fitting', label: 'Fitting', count: 5 },
          { value: 'valve', label: 'Valve', count: 3 }
        ],
        selectedValues: [],
        expanded: true
      },
      {
        id: 'status',
        title: 'Status',
        options: [
          { value: 'pending', label: 'Pending', count: 8 },
          { value: 'approved', label: 'Approved', count: 10 }
        ],
        selectedValues: []
      }
    ],
    showActiveFiltersBar: true,
    showMainSearch: true,
    mainSearchPlaceholder: 'Search filters...'
  });
  
  // Event handlers
  onFilterChange(event: FilterChangeEvent): void {
    console.log('Filter changed:', event);
    // Update your filter state
    const config = this.filterConfig();
    const section = config.sections.find(s => s.id === event.sectionId);
    if (section) {
      if (event.selected) {
        section.selectedValues = [...section.selectedValues, event.value];
      } else {
        section.selectedValues = section.selectedValues.filter(v => v !== event.value);
      }
      this.filterConfig.set({ ...config });
    }
  }
  
  onSelectAll(event: FilterSelectAllEvent): void {
    const config = this.filterConfig();
    const section = config.sections.find(s => s.id === event.sectionId);
    if (section) {
      if (event.selectAll) {
        section.selectedValues = section.options.map(opt => opt.value);
      } else {
        section.selectedValues = [];
      }
      this.filterConfig.set({ ...config });
    }
  }
  
  onChipRemoved(chip: ActiveFilterChip): void {
    // Handle chip removal
    this.onFilterChange({
      sectionId: chip.sectionId,
      value: chip.value,
      selected: false
    });
  }
  
  onClearAll(): void {
    const config = this.filterConfig();
    config.sections.forEach(section => {
      section.selectedValues = [];
    });
    this.filterConfig.set({ ...config });
  }
}
```

## Advanced Usage

### Custom Chip Colors

```typescript
const config: FilterPanelConfig = {
  sections: [...],
  chipColors: {
    'status': 'primary',
    'category': 'secondary',
    'workPackage': 'tertiary'
  }
};
```

### Custom Label Formatters

```typescript
const config: FilterPanelConfig = {
  sections: [...],
  labelFormatters: {
    'status': (value: string) => value.charAt(0).toUpperCase() + value.slice(1),
    'workPackage': (value: string) => {
      const wp = workPackages.find(wp => wp.id === value);
      return wp ? `${wp.name} (${wp.project})` : value;
    }
  }
};
```

### Handling Unassigned Values

```typescript
const config: FilterPanelConfig = {
  sections: [
    {
      id: 'workPackage',
      title: 'Work Package',
      options: [
        { value: 'wp-1', label: 'Work Package 1', count: 5 },
        { value: 'wp-2', label: 'Work Package 2', count: 3 }
      ],
      selectedValues: [],
      unassignedValue: '__unassigned__',
      includeUnassigned: false
    }
  ]
};
```

### Conditional Section Visibility

```typescript
const config: FilterPanelConfig = {
  sections: [
    {
      id: 'category',
      title: 'Category',
      options: [...],
      selectedValues: [],
      visible: hasCategories() // Conditionally show/hide
    }
  ]
};
```

## Configuration Reference

### FilterPanelConfig

```typescript
interface FilterPanelConfig {
  sections: FilterSectionConfig[];
  showActiveFiltersBar?: boolean;        // Default: true
  showMainSearch?: boolean;               // Default: true
  mainSearchPlaceholder?: string;        // Default: 'Search filters...'
  emptyStateMessage?: string;            // Default: 'No filter data available'
  emptyStateHint?: string;               // Optional hint text
  chipColors?: Record<string, string>;  // Custom colors by section ID
  labelFormatters?: Record<string, (value: string) => string>; // Custom formatters
}
```

### FilterSectionConfig

```typescript
interface FilterSectionConfig {
  id: string;                    // Unique identifier
  title: string;                 // Display title
  sectionType?: 'checkbox' | 'range' | 'date' | 'chips'; // Section type (default: 'checkbox')
  options: FilterOption[];       // Available options (for checkbox/chips)
  selectedValues: string[];     // Currently selected values (for checkbox/chips)
  showSearch?: boolean;          // Auto-enabled if > 8 options
  expanded?: boolean;            // Default: true (false for range/date)
  visible?: boolean;             // Default: true
  unassignedValue?: string;      // Special unassigned value
  includeUnassigned?: boolean;   // Whether unassigned is selected
  
  // Range section properties
  rangeMin?: number;             // Minimum boundary value
  rangeMax?: number;             // Maximum boundary value
  currentMin?: number | null;    // Current min filter value
  currentMax?: number | null;    // Current max filter value
  rangeUnit?: string;            // Unit label (e.g., "ft", "mm")
  rangeStep?: number;            // Step value for inputs
  rangeMode?: 'simple' | 'feet-inches'; // Input mode
  
  // Date section properties
  dateFrom?: string | null;      // Current "from" date (ISO string)
  dateTo?: string | null;        // Current "to" date (ISO string)
  dateFormat?: string;           // Date format (auto-detected by locale)
  dateFromLabel?: string;        // Label for "from" input (default: 'From')
  dateToLabel?: string;          // Label for "to" input (default: 'To')
  
  // Chips section properties
  chipsMode?: 'single' | 'multi'; // Selection mode (default: 'multi')
  chipsAllowDeselect?: boolean;  // Allow deselection (default: true)
}
```

## Section Types

### 1. Checkbox Section (Default)

Standard checkbox-based filter with Select All/Deselect All controls.

```typescript
{
  id: 'status',
  title: 'Status',
  sectionType: 'checkbox', // or omit (default)
  options: [
    { value: 'active', label: 'Active', count: 10 },
    { value: 'completed', label: 'Completed', count: 5 }
  ],
  selectedValues: []
}
```

### 2. Range Section

Numeric range filter with min/max inputs. Supports simple mode or feet-inches mode for length measurements.

```typescript
// Simple range (e.g., price, quantity)
{
  id: 'price',
  title: 'Price',
  sectionType: 'range',
  rangeMin: 0,
  rangeMax: 1000,
  currentMin: null,
  currentMax: null,
  rangeUnit: '$',
  rangeStep: 10
}

// Feet-inches range (e.g., length)
{
  id: 'length',
  title: 'Length',
  sectionType: 'range',
  rangeMin: 0,
  rangeMax: 100,
  currentMin: null,
  currentMax: null,
  rangeMode: 'feet-inches'
}
```

### 3. Date Section

Date range filter with From/To date pickers. Automatically detects locale for date format.

```typescript
{
  id: 'dueDate',
  title: 'Due Date',
  sectionType: 'date',
  dateFrom: null,
  dateTo: null,
  dateFromLabel: 'From',
  dateToLabel: 'To'
}
```

**Features:**
- Locale-aware date format (US: mm/dd/yyyy, others: dd/mm/yyyy)
- Validation: "From" date cannot be after "To" date
- "To" date minimum is automatically set to "From" date
- Visual indicator (●) when filter is active

### 4. Chips Section

Chip-based filter where chips can be highlighted/unhighlighted. Great for tags, categories, or status values where visual grouping matters.

```typescript
{
  id: 'tags',
  title: 'Tags',
  sectionType: 'chips',
  options: [
    { value: 'urgent', label: 'Urgent', count: 5 },
    { value: 'review', label: 'Review', count: 3 },
    { value: 'blocked', label: 'Blocked', count: 2 }
  ],
  selectedValues: [],
  chipsMode: 'multi',        // or 'single' for single selection
  chipsAllowDeselect: true   // allow deselecting all
}
```

**Features:**
- Multi-select or single-select mode
- Select All / Clear controls
- Optional search for many options
- Visual summary badge showing selection count
- Active chips are highlighted

### FilterOption

```typescript
interface FilterOption {
  value: string;        // Filter value
  label: string;        // Display label
  count?: number;       // Item count (optional)
  disabled?: boolean;   // Whether disabled
}
```

## Events

### filterChanged

Emitted when a filter option is selected/deselected:

```typescript
interface FilterChangeEvent {
  sectionId: string;
  value: string;
  selected: boolean;
}
```

### selectAllChanged

Emitted when Select All or Deselect All is clicked:

```typescript
interface FilterSelectAllEvent {
  sectionId: string;
  selectAll: boolean; // true = select all, false = deselect all
}
```

### rangeChanged

Emitted when a range filter value changes:

```typescript
interface RangeFilterChangeEvent {
  sectionId: string;
  minValue: number | null;
  maxValue: number | null;
}
```

### dateChanged

Emitted when a date filter value changes:

```typescript
interface DateFilterChangeEvent {
  sectionId: string;
  dateFrom: string | null;
  dateTo: string | null;
}
```

### chipRemoved

Emitted when an active filter chip is removed:

```typescript
interface ActiveFilterChip {
  id: string;
  sectionId: string;
  value: string;
  displayLabel: string;
  color?: string;
}
```

### clearAll

Emitted when "Clear All" button is clicked. No payload.

## Styling

The component uses CSS custom properties for theming and supports dark mode automatically via `--fab-*` global variables. No `:host-context` dark mode blocks are needed.

- `--fab-color-surface-*` - Surface/background colors
- `--fab-color-text-*` - Text and icon colors
- `--fab-color-border-*` - Border and divider colors
- `--fab-shadow-*` - Elevation and depth shadows

## Examples

### Example 1: Projects Page Filter

```typescript
filterConfig = signal<FilterPanelConfig>({
  sections: [
    {
      id: 'status',
      title: 'Status',
      options: projectStatuses.map(s => ({
        value: s.id,
        label: s.name,
        count: getProjectCountByStatus(s.id)
      })),
      selectedValues: []
    },
    {
      id: 'priority',
      title: 'Priority',
      options: priorities.map(p => ({
        value: p.id,
        label: p.name,
        count: getProjectCountByPriority(p.id)
      })),
      selectedValues: []
    }
  ],
  showActiveFiltersBar: true,
  showMainSearch: true
});
```

### Example 2: BOM Filter (from Model Panel)

```typescript
filterConfig = signal<FilterPanelConfig>({
  sections: [
    {
      id: 'discipline',
      title: 'Discipline',
      options: disciplineOptions(),
      selectedValues: filterState().disciplines
    },
    {
      id: 'category',
      title: 'Category',
      options: categoryOptions(),
      selectedValues: filterState().categories
    },
    {
      id: 'status',
      title: 'Status',
      options: statusOptions(),
      selectedValues: filterState().statuses
    }
  ],
  chipColors: {
    'status': 'primary',
    'discipline': 'secondary'
  }
});
```

## Migration from filters-tab

If you're currently using `FiltersTabComponent`, you can migrate to `FilterPanelComponent`:

1. **Create configuration** - Convert your filter sections to `FilterSectionConfig[]`
2. **Update template** - Replace `<fabui-filters-tab>` with `<fabui-filter-panel>`
3. **Handle events** - Map the new events to your existing filter state management
4. **Test** - Verify all filter functionality works as expected

The new component is more flexible and can be used in any context, not just tabs.
