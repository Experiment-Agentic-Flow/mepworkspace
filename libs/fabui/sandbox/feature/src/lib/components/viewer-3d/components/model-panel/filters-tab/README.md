# 3D Viewer Filters Tab

A comprehensive filtering system for 3D model elements with both Simple and Smart query modes.

## Features

### 🎯 Dual Filter Modes

#### Simple Mode (E-commerce Style)
- **Checkbox-based filtering** with collapsible groups
- **Live element counts** for each filter option
- **Multi-select** within filter groups
- **Search within filters** for large option lists
- **Auto-generated filters** from model properties

#### Smart Mode (Query Builder)
- **Visual query builder** with IF/THEN logic
- **AND/OR operators** between rules and groups
- **Nested rule groups** for complex queries
- **Dynamic operators** based on property types:
  - **String**: equals, contains, starts with, ends with, etc.
  - **Number**: greater than, less than, between, etc.
  - **Enum**: equals, in, not in
  - **Boolean**: is true, is false

### 💾 Saved Presets
- **Save filter configurations** for reuse
- **Favorite presets** for quick access
- **Persistent storage** via localStorage
- **Mode-specific presets** (Simple or Smart)

### 🎨 UI Features
- **Live preview** of matching element count
- **Responsive design** for mobile and desktop
- **Modus 2.0 components** for consistency
- **Collapsible sections** to save space
- **Clear visual feedback** for active filters

## Architecture

### Components

```
filters-tab/
├── filters-tab.component.ts          # Main container
├── filters-tab.component.html
├── filters-tab.component.scss
├── filter-group/                     # Simple mode filter group
│   └── filter-group.component.ts
├── filter-rule/                      # Smart mode individual rule
│   └── filter-rule.component.ts
├── filter-rule-group/                # Smart mode rule group
│   └── filter-rule-group.component.ts
├── filter.models.ts                  # Data models & types
├── filter-query.service.ts           # Query execution engine
└── README.md
```

### Data Models

- **FilterMode**: `simple` | `smart`
- **FilterGroup**: Configuration + options for simple mode
- **FilterProperty**: Available properties for smart mode
- **FilterRule**: Individual condition (property + operator + value)
- **FilterRuleGroup**: Group of rules with logical operator
- **SmartFilterQuery**: Complete query with nested groups
- **FilterPreset**: Saved filter configuration

### Query Execution

The `FilterQueryService` evaluates queries against model elements:

```typescript
// Simple filters (AND between groups, OR within groups)
evaluateSimpleFilters(filters: AppliedFilters, elements: ViewerElementInfo[]): ViewerElementInfo[]

// Smart queries (recursive evaluation with nested groups)
evaluateSmartQuery(query: SmartFilterQuery, elements: ViewerElementInfo[]): ViewerElementInfo[]
```

## Usage

### In Model Panel

The Filters tab is automatically added to the Project Data panel:

```html
<fabui-filters-tab
  [elements]="viewerElements()"
  [loading]="loadingViewerElements()"
  (filtersApplied)="onFiltersApplied($event)"
  (filtersCleared)="onFiltersCleared()">
</fabui-filters-tab>
```

### Inputs
- `elements`: Array of `ViewerElementInfo` objects to filter
- `loading`: Boolean indicating if elements are loading

### Outputs
- `filtersApplied`: Emits array of element IDs that match filters
- `filtersCleared`: Emits when all filters are cleared

## Filter Properties

Filters are auto-generated from model element properties:

### Common Properties
- **type**: Element type (Pipe, Duct, Fitting, etc.)
- **domain**: Domain type (Piping, HVAC, Electrical)
- **category**: Element category
- **material**: Material type
- **size**: Size or dimensions
- **status**: Status (Approved, Pending, etc.)
- **workPackage**: Associated work package
- **assembly**: Associated assembly

### Custom Properties
Any property found in `element.properties` is automatically included.

## Examples

### Simple Filter Example
```
Category: ☑ Pipe, ☑ Fitting
Material: ☑ Steel
Size: ☑ 4", ☑ 6"

Result: All Pipe AND Fitting elements that are Steel AND (4" OR 6")
```

### Smart Query Example
```
Rule Group (AND):
  - Category equals "Pipe"
  - Size greater than 4
  OR
  Rule Group (AND):
    - Category equals "Fitting"
    - Material contains "Steel"

Result: (Pipes > 4") OR (Steel Fittings)
```

## Operators by Type

### String Operators
- equals, not equals
- contains, not contains
- starts with, ends with
- is empty, is not empty

### Number Operators
- equals, not equals
- greater than, greater than or equal
- less than, less than or equal
- between

### Enum Operators
- equals, not equals
- is one of, is not one of

### Boolean Operators
- is true, is false

## Integration with Viewer

When filters are applied:
1. Elements are evaluated against the query
2. Matching element IDs are emitted via `filtersApplied` output
3. Parent component uses `ViewerIntegrationService.isolateElements()` to show only matching elements
4. When cleared, `ViewerIntegrationService.showAllElements()` restores visibility

## Performance Considerations

- **Lazy loading**: Elements are only loaded when Filters tab is opened
- **Debouncing**: Filter changes are debounced (300ms) before applying
- **Efficient evaluation**: Query service uses optimized comparison logic
- **Caching**: Filter options are cached per model

## Future Enhancements

### Planned Features
1. **Export/Import presets** - Share filter configurations
2. **Filter templates** - Pre-built queries for common scenarios
3. **Visual highlighting** - Highlight filtered elements in viewer
4. **Filter history** - Undo/redo filter changes
5. **Advanced operators** - Regular expressions, custom functions
6. **Filter analytics** - Show distribution of property values

### Integration Points
- **BOM Tab**: Share filter logic with BOM grid
- **Assemblies Tab**: Coordinate assembly-based filtering
- **Work Packages Tab**: Sync work package filters

## Development Notes

### Adding New Filter Properties

To add a new filterable property:

1. Ensure the property exists in `ViewerElementInfo.properties`
2. The filter will be auto-generated on tab load
3. Optionally, add a custom icon in `getIconForProperty()`
4. Optionally, add custom formatting in `formatLabel()`

### Customizing Operators

To add new operators:

1. Add to `FilterOperator` enum in `filter.models.ts`
2. Add label to `OPERATOR_LABELS`
3. Add to appropriate type in `OPERATORS_BY_TYPE`
4. Implement comparison logic in `FilterQueryService.compareValues()`

### Testing

Test coverage should include:
- Simple filter evaluation (AND/OR logic)
- Smart query evaluation (nested groups)
- Operator logic for all types
- Preset save/load functionality
- UI interactions (expand/collapse, search, etc.)

## Troubleshooting

### Filters not showing
- Ensure models are loaded in viewer
- Check that `viewerElements()` signal has data
- Verify `loadViewerElements()` is called when tab opens

### Filters not applying
- Check browser console for errors
- Verify `ViewerIntegrationService` is properly injected
- Ensure viewer instance is initialized

### Performance issues
- Reduce number of elements by pre-filtering
- Increase debounce delay
- Consider virtual scrolling for large option lists

## License

Part of the FAB UI application - Trimble Internal Use Only
