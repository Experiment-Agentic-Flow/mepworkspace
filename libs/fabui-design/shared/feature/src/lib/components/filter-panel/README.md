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
  options: FilterOption[];       // Available options
  selectedValues: string[];     // Currently selected values
  showSearch?: boolean;          // Auto-enabled if > 15 options
  expanded?: boolean;            // Default: true
  visible?: boolean;             // Default: true
  unassignedValue?: string;      // Special unassigned value
  includeUnassigned?: boolean;   // Whether unassigned is selected
}
```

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

The component uses CSS custom properties for theming and supports dark mode automatically. All colors use Modus design tokens:

- `--modus-wc-color-base-*` - Base colors
- `--modus-primary` - Primary accent color
- `--modus-border-color` - Border colors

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
