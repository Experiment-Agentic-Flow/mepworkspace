import { Injectable } from '@angular/core';
import { Filters, FiltersState } from 'libs/vendorweb3d/search/model/src/lib/models/filter.model';

@Injectable({
  providedIn: 'root',
})
export class SearchSuggestionService {
  handleSuggestionSelected(
    selectedSuggestion: string,
    filtersData: Filters,
    filtersState: FiltersState,
    setFiltersState: (state: FiltersState) => void,
    setFilterQuery: (key: keyof Filters, value: string) => void,
    startSearchProcess: (query: string) => void,
    redirectToProducts?: () => void
  ): void {
    let foundKey: keyof Filters | undefined;
    let foundValue: string | undefined;

    // extract filter name and type if present in the format "name (type)"
    const match = selectedSuggestion.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    const filterName = match ? match[1].trim() : selectedSuggestion.trim();
    const filterType = match ? match[2].trim() as keyof Filters : undefined;

    Object.entries(filtersData).forEach(([key, subFilters]) => {
      if (Array.isArray(subFilters)) {
        const foundItem = subFilters.find(item => item.name === filterName);

        if (foundItem && (filterType ? key.toLowerCase() === filterType.toLowerCase() : true)) {
          foundKey = key as keyof Filters;
          foundValue = foundItem.value;
        }
      }
    });

    if (foundKey && foundValue) {
      const newFiltersState: FiltersState = {
        ...filtersState,
        [foundKey]: foundValue,
        touched: true,
      };
      setFiltersState(newFiltersState);
      setFilterQuery(foundKey, foundValue);
      
      if (redirectToProducts) {
        redirectToProducts();
      }
    } else {
      startSearchProcess(selectedSuggestion);
    }
  }
}