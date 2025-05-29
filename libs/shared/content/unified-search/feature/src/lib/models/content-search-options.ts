import { ContentSearchService } from '../services/content-search.service';
import { ContentSearchProviderConfig } from './content-search-provider-config';
import { ActionsOptions } from '../components/content-panels/action-panel/action-panel.options';
import { SearchResultOptions } from '../components/content-panels/results-panel/results-panel.options';
import { SearchOptions } from '../components/content-panels/search-panel/search-panel.options';

/**
 * Options to customize the look and functionality of content search at initialization
 */
export class ContentSearchOptions {
  constructor() {}

  api?: ContentSearchService;

  providers: ContentSearchProviderConfig[] = [];

  breadcrumbsEnabled = true;

  // rememberLastUsedProvider = false;

  // /** Must provide a unique key to store last used provider in local storage if rememberLastUsedProvider == true **/
  // lastUsedProviderLocalStorageKey = '';

  /** Set the selected search provider **/
  selectedProviderKey = '';

  private _actions = new ActionsOptions();
  get actions() {
    return this._actions;
  }
  private _search = new SearchOptions();
  get search() {
    return this._search;
  }

  private _searchresults = new SearchResultOptions();
  get searchResults() {
    return this._searchresults;
  }
}
