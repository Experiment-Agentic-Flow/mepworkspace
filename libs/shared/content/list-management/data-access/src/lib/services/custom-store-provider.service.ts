import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ContentListManagementConfig } from '../config/content-list-management.config';
import CustomStore from 'devextreme/data/custom_store';
import { LoadQueryBuilder } from '../utils/load-query-builder';

@Injectable()
export class CustomStoreProviderService {
  constructor(
    @Inject(ContentListManagementConfig) private listManagementConfig: ContentListManagementConfig,
    private httpClient: HttpClient
  ) {}

  createCustomStore(listIdResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      load: (loadOptions) => {
        const listId = listIdResolver();
        const loadQuery = new LoadQueryBuilder(
          `${this.listManagementConfig.listManagementURI}/contentlist/lists`,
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
