import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';

@Injectable({ providedIn: 'root' })
export class TopazElectricalProviderConfig extends ContentProviderConfig {
  constructor(searchProvider: TopazSearchProvider, private translocoService: TranslocoService) {
    super();
    this.providerName = 'Topaz Electrical';
    this.searchProvider = searchProvider;

    this.components = {
      searchComponent: {},

      filterComponent: {},

      breadcrumbComponent: {},

      resultsComponent: {
        componentConfig: {
          columnDefinitions: this.getGridColumns()
        }
      }
    };
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('topazProvider.catalogueNumber')
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('topazProvider.description')
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size')
      },
      {
        dataField: 'type',
        caption: this.translocoService.translate('topazProvider.itemType')
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate('topazProvider.manufacturer')
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'pricePer',
        caption: this.translocoService.translate('topazProvider.pricePer')
      },
      {
        dataField: 'laborHours',
        caption: this.translocoService.translate('topazProvider.laborHours')
      },
      {
        dataField: 'laborPer',
        caption: this.translocoService.translate('topazProvider.laborPer')
      }
    ];
  }
}
