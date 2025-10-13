import { Injectable } from '@angular/core';
import { ListManagementSearchAdapter } from './list-management-search.adapter';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

@Injectable({ providedIn: 'root' })
export class ListManagementSearchAdapterFactory {
  constructor(private contentListManagementService: ContentListManagementService) {}

  createAdapter(
    listCategories: string[],
    sourceFilters: string[],
    searchFields: string[] = [],
    orderBy?: string,
    entityId?: string
  ): ListManagementSearchAdapter {
    const adapter = new ListManagementSearchAdapter(
      this.contentListManagementService,
      listCategories,
      sourceFilters,
      searchFields,
      orderBy,
      entityId
    );
    return adapter;
  }
}
