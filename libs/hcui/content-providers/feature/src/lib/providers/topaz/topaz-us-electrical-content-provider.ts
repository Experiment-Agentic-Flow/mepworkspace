import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, take } from 'rxjs/operators';
import { scopeName } from '../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProvider } from '../content-provider';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { TopazSearchAdapter, TopazSearchResultsViewModel, TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { Observable } from 'rxjs';


@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class TopazUsElectricalContentProvider implements ContentProvider {
  providerKey: string = 'topaz-electrical-us'
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private topazSearchService: TopazSearchService,
    topazContentSearchAdapter: TopazSearchAdapter,
    private translocoService: TranslocoService) {

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('topazProvider.providerName'),
          providerKey: this.providerKey,
          searchAdapter: topazContentSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(),
              }
            },
          },
        };
      });
  }

  getItemDetails(itemId: string, mapper?) {
    return this.topazSearchService.getItemDetails(itemId).pipe(
      map(item => mapper && mapper(item) || item)
    )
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
