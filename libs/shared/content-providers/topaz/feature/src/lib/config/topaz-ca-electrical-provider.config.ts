import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';
import { filter, take } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TopazCaElectricalProviderConfig extends ContentProviderConfig {

  constructor(
    searchProvider: TopazSearchProvider,
    private translocoService: TranslocoService) {
    super();
    this.providerName = 'Topaz Electrical (CA)';
    this.searchProvider = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess'),
        take(1)
      )
      .subscribe(() => {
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
      });
  }

  private getGridColumns() {
    return <any>[
      {
        dataField: 'canCatalogueNumber',
        caption: this.translocoService.translate('topazProvider.catalogueNumber')
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('topazProvider.description')
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size')
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('topazProvider.itemType')
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('topazProvider.manufacturer')
      },
      {
        dataField: 'priceLabor',
        caption: this.translocoService.translate('topazProvider.priceLaborUnit'),
        cellTextAlign: 'right',
        precision: 0
      },
      {
        dataField: 'canPrice',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right',
        precision: 2
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate('topazProvider.laborHours'),
        precision: 3
      }
    ];
  }
}
