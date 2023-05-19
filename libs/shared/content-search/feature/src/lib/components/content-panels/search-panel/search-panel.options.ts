export class SearchOptions {
  private _searchTerm = '';
  private _hideProviderDropdown = false;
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
}
