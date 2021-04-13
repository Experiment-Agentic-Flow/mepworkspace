import { ActionsOptions } from '../components/content-panels/action-panel/action-panel-options';

/**
 * Options to customize the look and functionality of content search at initialization
 */
export class ContentSearchOptions {
  constructor() {}

  /** Allow search results to be retained after the search window/screen is no longer displayed. */
  persistSearchState = false;

  /** Enable the filter panel to execute searches. This option is dependant on the provider supporting filter panel querying. */
  showFilterPanel = true;

  /** Allows a search provider to be selected by default **/
  selectedProviderKey: string = '';

  private _searchTerm = '';
  /** Specify a search term that will used to execute a search automatically after initialization */
  get searchTerm() {
    return this._searchTerm;
  }
  set searchTerm(value: string) {
    this._searchTerm = value ? value.trim() : '';
  }

  private _actions = new ActionsOptions();
  /** Event streams emitted by content search */
  get actions() {
    return this._actions;
  }

  /** Configuration options for the search results component */
  searchResultComponent = {
    enableColumnFilter: true,
    pageSize: null,
  };
}
