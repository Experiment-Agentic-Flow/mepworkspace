export interface SearchFilterCategory {
  /** Identifier for the filter that will be provided when loading sub categories. */
  filterKey: string;
  /** Filter display heading  */
  filterHeading: string;
  /** Value associated with the filter that will be provided when loading sub categories. */
  filterValue?: any;
  /** Flag specifying whether the filter has additional sub categories that are to be loaded.*/
  hasChildren: boolean;

  /** Internal unique identifier */
  id?: string;
  /** Internal property for loadeded sub categories */
  children?: SearchFilterCategory[];
  
  expanded?: boolean;
}
