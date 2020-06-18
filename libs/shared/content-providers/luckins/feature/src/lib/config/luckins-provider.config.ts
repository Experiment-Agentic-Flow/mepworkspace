import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsSearchProvider } from '../adapters/luckins-search-provider.adapter';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsProviderConfig extends ContentProviderConfig {
  constructor(searchProvider: LuckinsSearchProvider) {
    super();
    this.providerName = 'Luckins';
    this.searchProvider = searchProvider;
    this.searchProvider.pageSize = this.pageSize;

    this.components = {
      searchComponent: { },

      resultsComponent: {
        componentConfig: { 
          columnDefinitions: this.getGridColumns(),
          pageSize: this.pageSize
        }
      }
    }
  }

  private pageSize = 5;

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'description',
        caption: 'Description'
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
        caption: 'Price (£)',
        cellTextAlign: 'right'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ];
  }
}
