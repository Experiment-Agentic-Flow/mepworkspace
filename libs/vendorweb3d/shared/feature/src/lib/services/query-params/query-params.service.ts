import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable({
  providedIn: 'root',
})
export class QueryParamsService {
  constructor(private router: Router) {}

  removeQueryParams(valuesToRemove: string[]) {
    const queryParams = { ...this.router.routerState.snapshot.root.queryParams };
    valuesToRemove.forEach((param) => delete queryParams[param]);
    this.router.navigate([], { queryParams });
  }

  setFilterQuery(value: string, key: any) {
    this.router.navigate([], {
      queryParams: { [value]: key, mode: 'filter' },
      queryParamsHandling: 'merge',
    });
  }

  setTreeViewMode(valuesToRemove: string[]) {
    const queryParams = { ...this.router.routerState.snapshot.root.queryParams };
    valuesToRemove.forEach((param) => delete queryParams[param]);
    queryParams['mode'] = SearchViewModes.TreeView;
    this.router.navigate([], { queryParams });
  }
}
