import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { MockProviderModule } from '../mock-provider.module';
import { MockProviderAdapter } from '../adapters/mock-provider.adapter';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';

@Injectable({ providedIn: MockProviderModule })
export class MockProviderConfig extends ContentProviderConfig {
  constructor(providerAdapter: MockProviderAdapter) {
    super();
    this.providerName = 'Mock Provider';
    this.searchProvider = providerAdapter;

    this.components = {
      searchComponent: {},

      resultsComponent: {
        componentConfig: { columnDefinitions: this.getGridColumns() }
      }
    }
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'description',
        caption: 'Description'
      },
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'size',
        caption: 'Size'
      },
      {
        dataField: 'finish',
        caption: 'Finish'
      },
      {
        dataField: 'price',
        caption: 'Price'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ];
  }
}
