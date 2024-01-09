import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import CustomStore from 'devextreme/data/custom_store';
import { LoadQueryBuilder } from '../utils/load-query-builder';

@Injectable()
export class CustomStoreProviderService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient
  ) {}

  createCustomStore(listIdResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      load: (loadOptions) => {
        const listId = listIdResolver();
        const loadQuery = new LoadQueryBuilder(
          `${this.listManagementBaseURI}/contentlist/lists`,
          'items',
          listId,
          this.httpClient
        );
        return loadQuery.execute();
      },
    },
    );
    return dataSource;
  }
}
