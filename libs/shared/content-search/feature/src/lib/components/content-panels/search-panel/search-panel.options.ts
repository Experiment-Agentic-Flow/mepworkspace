export class SearchOptions {
  private _searchTerm = '';
  /** Specify a search term that will perform a search automatically once search has loaded */
  get searchTerm() {
    return this._searchTerm;
  }
  set searchTerm(value: string) {
    this._searchTerm = value ? value.trim() : '';
  }
}
