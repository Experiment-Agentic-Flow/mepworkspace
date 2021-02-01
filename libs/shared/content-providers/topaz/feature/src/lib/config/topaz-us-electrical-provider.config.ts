import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { TopazSearchProvider } from '../adapters/topaz-search-provider.adapter';
import { filter, take } from 'rxjs/operators';
import { scopeName } from '../transloco.scope';
import { SharedContentProvidersTopazFeatureModule } from '../shared-content-providers-topaz-feature.module';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';


@Injectable({ providedIn: SharedContentProvidersTopazFeatureModule })
export class TopazUsElectricalProviderConfig extends ContentProviderConfig {
  providerName: string;
  providerKey: string = 'topaz-electrical-us'
  searchAdapter: ContentSearchAdapter;

  constructor(
    searchProvider: TopazSearchProvider,
    private translocoService: TranslocoService) {
    super();
    this.searchAdapter = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('topazProvider.providerName');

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

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'usCatalogueNumber',
        caption: this.translocoService.translate('topazProvider.catalogueNumber'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('topazProvider.description'),
        allowSorting: true
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('topazProvider.itemType'),
        allowFiltering: true,
        allowSorting: true
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('topazProvider.manufacturer'),
        allowFiltering: true,
        allowSorting: true
      },

      {
        dataField: 'usPrice',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right',
        precision: 2,
        allowSorting: true
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate('topazProvider.laborHours'),
        precision: 3,
        allowSorting: true
      },

      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate('topazProvider.priceLaborUnit'),
        cellTextAlign: 'left',
        allowSorting: true
      },
    ];
  }
}
