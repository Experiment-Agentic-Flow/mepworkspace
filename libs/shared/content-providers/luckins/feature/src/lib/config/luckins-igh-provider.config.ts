import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsIghSearchProvider } from '../adapters/luckins-igh-search-provider.adapter';
import { filter, take } from 'rxjs/operators';
import { scopeNameSwiss } from '../transloco.scope';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsIghProviderConfig extends ContentProviderConfig {
  providerName: string;
  providerKey: string = 'luckins-igh'
  searchAdapter: ContentSearchAdapter;
  
  constructor(searchProvider: LuckinsIghSearchProvider, private translocoService: TranslocoService) {
    super();
    this.searchAdapter = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeNameSwiss),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('luckinsIghProvider.providerName');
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
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('luckinsIghProvider.catalogueNumber')
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('luckinsIghProvider.description')
      },
      {
        dataField: 'finish',
        caption: this.translocoService.translate('luckinsIghProvider.material')
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate('luckinsIghProvider.manufacturer')
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate('luckinsIghProvider.price'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'per',
        caption: this.translocoService.translate('luckinsIghProvider.pricePer')
      }
    ];
  }
}
