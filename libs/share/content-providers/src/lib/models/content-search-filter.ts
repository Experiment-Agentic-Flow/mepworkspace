import { Observable } from 'rxjs';

export interface ContentSearchFilter {
  id?: string; // identifier (internal to content search lib)

  isSelected?: boolean; // flag to determine if the filter is currently selected
  filterHeading: string; // Name that will be displayed for the filter.
  filterField?: string; // Corresponsing field that will be queried in the provider api
  filterValue?: string; // Value of filtering field.
  
  hasChildren?: boolean; // Flag to specify if this filter has further child filters.
  children?: ContentSearchFilter[]; // Child filters
  fetchChildren?: () => Observable<ContentSearchFilter[]>; // Function to load the child filters.
}
