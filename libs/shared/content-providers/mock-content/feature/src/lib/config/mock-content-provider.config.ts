import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { MockContentSearchAdapter } from '../adapters/mock-content-search.adapter';
import { SharedContentProvidersMockContentFeatureModule } from '../shared-content-providers-mock-content-feature.module';

@Injectable({ providedIn: SharedContentProvidersMockContentFeatureModule })
export class MockContentProviderConfig extends ContentProviderConfig {
  constructor(mockContentSearchAdapter: MockContentSearchAdapter) {
    super();
    this.providerName = 'Mock Provider';
    this.searchProvider = mockContentSearchAdapter;
    this.providerNameTranslationKey = 'mockProvider';

    this.components = {
      searchComponent: {},

      filterComponent: {},

      breadcrumbComponent: {},

      resultsComponent: {
        componentConfig: {
          columnDefinitions: this.getGridColumns()
        }
      }
    }
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'description',
        caption: 'Description Mock'
      },
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number Mock'
      },
      {
        dataField: 'size',
        caption: 'Size Mock'
      },
      {
        dataField: 'finish',
        caption: 'Finish Mock'
      },
      {
        dataField: 'price',
        caption: 'Price Mock'
      },
      {
        dataField: 'per',
        caption: 'Per Mock'
      }
    ];
  }
}
