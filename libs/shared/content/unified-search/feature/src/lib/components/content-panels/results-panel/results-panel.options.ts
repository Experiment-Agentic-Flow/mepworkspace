export class SearchResultOptions {
  enableColumnFilter = true;
  enableMultiSelect = false;
  enablePaginationMargin = false;

  private readonly PAGE_SIZE_MAX_VALUE = 100;
  private _pageSize = this.PAGE_SIZE_MAX_VALUE;
  get pageSize() {
    return this._pageSize;
  }

  set pageSize(value: number) {
    if (value > this.PAGE_SIZE_MAX_VALUE) {
      throw new Error(`Value cannot be greater than ${this.PAGE_SIZE_MAX_VALUE}.`);
    }
    this._pageSize = value;
  }
}
