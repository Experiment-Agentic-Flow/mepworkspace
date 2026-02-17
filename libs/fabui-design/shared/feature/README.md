# FAB UI Design - Shared Feature Components

This library contains custom Angular components built specifically for the FAB UI Design application. These components provide domain-specific functionality and UI patterns beyond the base Modusy component library.

## Components Overview

### 1. Side Panel Header (`fabui-side-panel-header`)

A reusable header component for side panels with title, badge, and action buttons.

**Import:**
```typescript
import { SidePanelHeaderComponent, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
```

**Usage:**
```html
<fabui-side-panel-header
  title="Panel Title"
  [badgeText]="'1,000 items'"
  [showBadge]="true"
  [actions]="panelActions"
  (close)="onClose()">
</fabui-side-panel-header>
```

**TypeScript:**
```typescript
import { Component } from '@angular/core';
import { SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';

@Component({
  selector: 'my-component',
  template: `...`
})
export class MyComponent {
  panelActions: SidePanelHeaderAction[] = [
    {
      icon: 'refresh',
      title: 'Refresh',
      action: () => this.refresh()
    },
    {
      icon: 'close',
      title: 'Close',
      action: () => this.close()
    }
  ];
}
```

**API:**
- `@Input() title: string` - Panel title text
- `@Input() badgeText?: string` - Optional badge text (e.g., item count)
- `@Input() showBadge: boolean` - Control badge visibility (default: true)
- `@Input() actions: SidePanelHeaderAction[]` - Array of action buttons
- `@Input() isDetached: boolean` - Whether panel is detached
- `@Output() layoutToggle` - Emitted when layout toggle is clicked
- `@Output() detach` - Emitted when detach is clicked
- `@Output() attach` - Emitted when attach is clicked
- `@Output() refresh` - Emitted when refresh is clicked
- `@Output() close` - Emitted when close is clicked

**SidePanelHeaderAction Interface:**
```typescript
interface SidePanelHeaderAction {
  icon: string;              // Modus icon name
  title: string;             // Tooltip text
  action: () => void;        // Action handler
  show?: () => boolean;     // Optional visibility function
}
```

---

### 2. Filter Panel (`fabui-filter-panel`)

A comprehensive, configuration-based filter panel component. See the [Filter Panel README](./src/lib/components/filter-panel/README.md) for complete documentation.

**Quick Example:**
```typescript
import { FilterPanelComponent, FilterPanelConfig } from '@hcworkspace/fabui-design/shared/feature';

filterConfig = signal<FilterPanelConfig>({
  sections: [
    {
      id: 'status',
      title: 'Status',
      options: [
        { value: 'active', label: 'Active', count: 10 },
        { value: 'inactive', label: 'Inactive', count: 5 }
      ],
      selectedValues: []
    }
  ],
  showActiveFiltersBar: true,
  showMainSearch: true
});
```

```html
<fabui-filter-panel
  [config]="filterConfig()"
  (filterChanged)="onFilterChange($event)"
  (selectAllChanged)="onSelectAll($event)"
  (chipRemoved)="onChipRemoved($event)"
  (clearAll)="onClearAll()">
</fabui-filter-panel>
```

**Features:**
- Configuration-based filter sections
- Active filters bar with removable chips
- Built-in search functionality
- Collapsible sections
- Select All/Deselect All actions
- Dark mode support
- Custom label formatters
- Conditional section visibility

---

### 3. Card (`fabui-card`)

A flexible card component that displays content in grid, list, or table view modes. Supports enhanced cards with thumbnails, progress bars, and action buttons.

**Import:**
```typescript
import { CardComponent } from '@hcworkspace/fabui-design/shared/feature';
import { ICard } from '@hcworkspace/fabui-design/shared/data-access';
```

**Usage:**
```html
<fabui-card
  [cards]="projectCards()"
  [viewMode]="'grid'"
  [showEnhancedCards]="true"
  [tableTitle]="'Project'"
  (cardClicked)="onCardClick($event)"
  (settingsClicked)="onSettingsClick($event)"
  (quickViewClicked)="onQuickViewClick($event)">
</fabui-card>
```

**View Modes:**
- `'grid'` - Grid layout with enhanced card styling
- `'list'` - List layout with compact cards
- `'table'` - DataGrid table view

**API:**
- `@Input() cards: ICard[]` - Array of card data
- `@Input() viewMode: string` - View mode: 'grid', 'list', or 'table'
- `@Input() showEnhancedCards: boolean` - Enable enhanced card styling
- `@Input() tableTitle: string` - Title for table view columns
- `@Output() cardClicked` - Emitted when card is clicked
- `@Output() imageLoaded` - Emitted when card image loads
- `@Output() imageError` - Emitted when card image fails to load
- `@Output() settingsClicked` - Emitted when settings button is clicked
- `@Output() quickViewClicked` - Emitted when quick view button is clicked

**ICard Interface:**
```typescript
interface ICard {
  id: string;
  name: string;
  number?: string;
  description?: string;
  location?: string;
  color?: string;
  statusText?: string;
  statusColor?: string;
  priorityText?: string;
  priorityColor?: string;
  type?: string;
  tags?: string[];
  cardPhoto?: string;
  cardThumbnail?: string;
  completion?: number;
  estimatedCompletion?: Date | string;
  actualCompletion?: Date | string;
  generalContractor?: string;
}
```

**Enhanced Card Features:**
- Color accent bar
- Thumbnail with placeholder pattern
- Card number badge
- Quick view button
- Settings button
- Progress bar or completion badge
- Status and priority badges
- Tags display
- Location and date details

---

### 4. Modal (`fabui-modal`)

A full-featured modal component using Angular CDK Portal for body-level rendering. Provides backdrop, header, body, and footer sections.

**Import:**
```typescript
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
```

**Usage:**
```html
<fabui-modal
  [visible]="showModal()"
  title="Modal Title"
  subtitle="Optional subtitle"
  [width]="'800px'"
  [maxWidth]="'90vw'"
  [maxHeight]="'90vh'"
  [closeOnBackdropClick]="true"
  (closed)="onModalClose()">
  
  <!-- Body content -->
  <div>Modal body content goes here</div>
  
  <!-- Footer actions -->
  <div footer>
    <modus-wc-button (buttonClick)="onModalClose()">Close</modus-wc-button>
    <modus-wc-button color="primary" (buttonClick)="onSave()">Save</modus-wc-button>
  </div>
</fabui-modal>
```

**API:**
- `@Input() visible: boolean` - Controls modal visibility
- `@Input() title: string` - Modal title
- `@Input() subtitle: string` - Optional subtitle text
- `@Input() width: string` - Modal width (default: '800px')
- `@Input() maxWidth: string` - Maximum width (default: '90vw')
- `@Input() maxHeight: string` - Maximum height (default: '90vh')
- `@Input() closeOnBackdropClick: boolean` - Close on backdrop click (default: true)
- `@Output() closed` - Emitted when modal closes

**Features:**
- Rendered at document.body level using Angular CDK Portal
- Prevents body scroll when open
- Backdrop overlay with click-to-close
- Responsive sizing
- Dark mode support
- Accessible close button

**Note:** `fabui-modal` is a declarative wrapper around `modus-wc-modal` that preserves the `[visible]`/`(closed)` API. It uses the native `<dialog>` element (via modus-wc-modal) for top-layer rendering, custom sizing, and accessibility.

---

### 5. Tag Badge (`fabui-tag-badge`)

An automatic tag badge component that applies correct styling based on tag category. Handles Status, Priority, Department, Scope, Count, and Custom tag types.

**Import:**
```typescript
import { TagBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
import { TagCategory } from '@hcworkspace/fabui-design/shared/data-access';
```

**Usage:**
```html
<fabui-tag-badge
  [name]="tag.name"
  [category]="TagCategory.Status"
  [color]="tag.color">
</fabui-tag-badge>
```

**API:**
- `@Input() name: string` - Tag name (required)
- `@Input() category: TagCategory` - Tag category (required)
- `@Input() color: string` - Tag color hex (default: '#6a6e79')

**Tag Types:**
- **Status** - Uses Modus badge with semantic color
- **Priority** - Uses Modus badge with semantic color
- **Department** - Custom styled badge with map_marker icon
- **Scope** - Outlined badge style
- **Count** - Counter variant badge
- **Custom** - Default tertiary counter badge

**TagCategory Values:**
```typescript
enum TagCategory {
  Status = 'status',
  Priority = 'priority',
  Department = 'department',
  Scope = 'scope',
  Count = 'count',
  Custom = 'custom'
}
```

---

### 6. Label Badge (`fabui-label-badge`)

A simple badge component for displaying text labels with Modus badge styling.

**Import:**
```typescript
import { LabelBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
```

**Usage:**
```html
<fabui-label-badge label="PDF" color="primary"></fabui-label-badge>
<fabui-label-badge label="IFC" color="secondary" variant="outlined"></fabui-label-badge>
<fabui-label-badge label="Active" color="success"></fabui-label-badge>
```

**API:**
- `@Input() label: string` - Badge label text (required)
- `@Input() color: BadgeColor` - Badge color (default: 'primary')
- `@Input() variant: BadgeVariant` - Badge variant (optional)

**BadgeColor:** `'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary'`

**BadgeVariant:** `'filled' | 'counter' | 'outlined'`

---

### 7. Project Tag Badge (`fabui-project-tag-badge`)

A convenience component for displaying project tags (strings) with default Custom category styling.

**Import:**
```typescript
import { ProjectTagBadgeComponent } from '@hcworkspace/fabui-design/shared/feature';
```

**Usage:**
```html
<fabui-project-tag-badge [tag]="tagName"></fabui-project-tag-badge>

@for (tag of projectTags(); track tag) {
  <fabui-project-tag-badge [tag]="tag"></fabui-project-tag-badge>
}
```

**API:**
- `@Input() tag: string` - Tag name (required)

**Note:** This component wraps `fabui-tag-badge` with `TagCategory.Custom` and default color. Use this for simple string tags without category information.

---

## Installation

All components are part of the `@hcworkspace/fabui-design/shared/feature` library:

```typescript
import {
  SidePanelHeaderComponent,
  FilterPanelComponent,
  CardComponent,
  ModalComponent,
  TagBadgeComponent,
  LabelBadgeComponent,
  ProjectTagBadgeComponent
} from '@hcworkspace/fabui-design/shared/feature';
```

## Dependencies

These components depend on:
- `@hcworkspace/fabui-design/ui-components` - Modusy component library
- `@hcworkspace/fabui-design/shared/data-access` - Data access interfaces
- `@hcworkspace/fabui-design/shared/util` - Utility functions
- Angular CDK Portal (for Modal component)
- DevExtreme DataGrid (for Card table view)

## Styling

All components support dark mode automatically via `--fab-*` global variables defined in `apps/fabui-design/src/styles/_global-variables.scss`. Components should never need `:host-context([data-theme='...'])` blocks for color/shadow theming.

Components use these CSS custom property families:
- `--fab-color-surface-*` - Surface/background colors
- `--fab-color-text-*` - Text and icon colors
- `--fab-color-border-*` - Border and divider colors
- `--fab-shadow-*` - Elevation and depth shadows
- `--modus-wc-color-*` - Modus WC base color overrides (set in `_global-variables.scss`)

## Examples

See the UI Components Demo page at `libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/` for live examples of all components.

## Related Documentation

- [Modusy UI Components](../ui-components/README.md) - Base component library
- [Filter Panel Component](./src/lib/components/filter-panel/README.md) - Detailed filter panel documentation
