import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class QueryParamsService {
  constructor(private readonly router: Router) {}

  removeQueryParams(valuesToRemove: string[]) {
    const queryParams = { ...this.router.routerState.snapshot.root.queryParams };
    valuesToRemove.forEach((param) => delete queryParams[param]);
    this.router.navigate([], { queryParams });
  }

  setFilterQuery(value: string, key: string | null | boolean) {
    this.router.navigate([], {
      queryParams: { [value]: key, mode: 'filter', showCategories: null, path: null, manufProductLine: null },
      queryParamsHandling: 'merge',
    });
  }

  setTreeViewMode(valuesToRemove: string[], path: string, manufProductLine: number) {
    const queryParams = { ...this.router.routerState.snapshot.root.queryParams };
    valuesToRemove.forEach((param) => delete queryParams[param]);
    queryParams['mode'] = SearchViewModes.TreeView;
    queryParams['path'] = path;
    queryParams['manufProductLine'] = manufProductLine;
    this.router.navigate([], { queryParams });
  }
}
