import { GridColumn } from "./grid-column";

export interface ResultsComponentConfig {
  columnDefinitions: GridColumn[];
  pageSize?: number;
  paginationMode: 'client' | 'server'
}
