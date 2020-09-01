export interface FilterCategory {
  filterKey: string;
  filterHeading: string;
  filterValue?: string;
  hasChildren: boolean;

  id?: string;
  children?: FilterCategory[];
}
