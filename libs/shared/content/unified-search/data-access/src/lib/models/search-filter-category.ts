export interface SearchFilterCategory {
  /** Unique identifier for the filter */
  id: string;
  /** Identifier for the filter that will be provided when loading sub categories. */
  filterKey: string;
  /** Filter display heading  */
  filterHeading: string;
  /** Value associated with the filter that will be provided when loading sub categories. */
  filterValue?: any;
  /** Flag specifying whether the filter should show as expanded by default.*/
  expanded?: boolean;
  /** Flag specifying whether the filter has additional sub categories that are to be loaded.*/
  hasChildren: boolean;

  /** Internal Flag to indicate child filters have been loaded */
  areChildrenLoaded?: boolean;
  /** Internal property for loadeded child categories */
  children?: SearchFilterCategory[];

  categoryId?: string;
}
