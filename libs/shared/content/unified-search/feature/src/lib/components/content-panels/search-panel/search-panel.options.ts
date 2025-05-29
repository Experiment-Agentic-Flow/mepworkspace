export class SearchOptions {
  private _searchTerm = '';
  private _hideProviderDropdown = false;
  private _rememberLastUsedProvider = false;
  /** Must provide a unique key to store last used provider in local storage if rememberLastUsedProvider == true **/
  private _lastUsedProviderLocalStorageKey = '';

  /** Specify a search term that will perform a search automatically once search has loaded */
  get searchTerm() {
    return this._searchTerm;
  }
  set searchTerm(value: string) {
    this._searchTerm = value ? value.trim() : '';
  }

  get hideProviderDropdown() {
    return this._hideProviderDropdown;
  }
  set hideProviderDropdown(value: boolean) {
    this._hideProviderDropdown = value;
  }

  get rememberLastUsedProvider() {
    return this._rememberLastUsedProvider;
  }
  set rememberLastUsedProvider(value: boolean) {
    this._rememberLastUsedProvider = value;
  }
  get lastUsedProviderLocalStorageKey() {
    return this._lastUsedProviderLocalStorageKey;
  }
  set lastUsedProviderLocalStorageKey(value: string) {
    this._lastUsedProviderLocalStorageKey = value;
  }
}
