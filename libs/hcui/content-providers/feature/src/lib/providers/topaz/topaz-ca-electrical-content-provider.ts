import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';
import { scopeName } from '../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TopazSearchAdapter } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class TopazCaElectricalContentProvider {
  providerKey: string = 'topaz-electrical-ca';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(topazContentSearchAdapter: TopazSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('topaz.providerName'),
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

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'canCatalogueNumber',
        caption: this.translocoService.translate('topazProvider.catalogueNumber'),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'longDescription',
        caption: this.translocoService.translate('topazProvider.description'),
        allowSorting: true,
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('topazProvider.size'),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('topazProvider.itemType'),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'manufacturerName',
        caption: this.translocoService.translate('topazProvider.manufacturer'),
        allowFiltering: true,
        allowSorting: true,
      },
      {
        dataField: 'canPrice',
        caption: this.translocoService.translate('topazProvider.price'),
        cellTextAlign: 'right',
        precision: 2,
        allowSorting: true,
      },
      {
        dataField: 'trimbleLabor',
        caption: this.translocoService.translate('topazProvider.laborHours'),
        precision: 3,
        allowSorting: true,
      },
      {
        dataField: 'pricePerUnit',
        caption: this.translocoService.translate('topazProvider.priceLaborUnit'),
        cellTextAlign: 'left',
        allowSorting: true,
      },
    ];
  }
}
