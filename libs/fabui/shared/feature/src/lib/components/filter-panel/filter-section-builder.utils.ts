import { FilterOption, FilterSectionConfig } from './filter-panel.models';
import { applyFiltersExcept, FilterAccessorMap, FilterSelectionState } from './filter-cascade.utils';

export interface CascadingSectionDefinition<T> {
  id: string;
  title: string;
  expanded?: boolean;
  getOptions: (items: T[]) => FilterOption[];
  getSelectedValues: () => string[];
}

/**
 * Builds checkbox filter sections using cascading semantics for option availability.
 */
export function buildCascadingCheckboxSections<T>(
  items: T[],
  state: FilterSelectionState,
  accessors: FilterAccessorMap<T>,
  definitions: CascadingSectionDefinition<T>[]
): FilterSectionConfig[] {
  return definitions.reduce<FilterSectionConfig[]>((sections, definition) => {
    const filteredItems = applyFiltersExcept(items, state, accessors, definition.id);
    const options = definition.getOptions(filteredItems);

    if (options.length === 0) {
      return sections;
    }

    sections.push({
      id: definition.id,
      title: definition.title,
      options,
      selectedValues: definition.getSelectedValues(),
      expanded: definition.expanded ?? false,
    });

    return sections;
  }, []);
}
