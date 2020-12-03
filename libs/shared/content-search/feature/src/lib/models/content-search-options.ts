import { ActionsOptions } from "../components/content-panels/action-panel/action-panel-options";

/**
 * Options to customize the look and functionality of content search
 */
export class ContentSearchOptions {
  constructor() { }

  showFilterPanel = true;
  /** Option that will allow search results to be retained after the search window/screen is no longer displayed  */
  persistSearchState = false;

  private _searchTerm = '';
  get searchTerm() {
    return this._searchTerm
  }
  set searchTerm(value: string) {
    this._searchTerm = value ? value.trim() : '';
  }

  private _actions = new ActionsOptions();
  get actions() {
    return this._actions;
  }

  searchResultComponent = {
    enableColumnFilter: true,
    pageSize: null
  }
}
