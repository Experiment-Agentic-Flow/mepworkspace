import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SharedContentProvidersLuckinsFeatureModule } from '../shared-content-providers-luckins-feature.module';
import { LuckinsSearchProvider } from '../adapters/luckins-search-provider.adapter';
import { take, filter } from 'rxjs/operators';
import { scopeNameUK } from '../transloco.scope';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';

@Injectable({ providedIn: SharedContentProvidersLuckinsFeatureModule })
export class LuckinsProviderConfig extends ContentProviderConfig {
  providerName: string;
  providerKey: string = 'luckins-uk';
  searchAdapter: ContentSearchAdapter;

  constructor(searchProvider: LuckinsSearchProvider, private translocoService: TranslocoService) {
    super();
    this.searchAdapter = searchProvider;

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeNameUK),
        take(1)
      )
      .subscribe(() => {
        this.providerName = this.translocoService.translate('luckinsProvider.providerName');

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
        caption: this.translocoService.translate('luckinsProvider.catalogueNumber')
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('luckinsProvider.description')
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate('luckinsProvider.size')
      },
      {
        dataField: 'finish',
        caption: this.translocoService.translate('luckinsProvider.material')
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate('luckinsProvider.price'),
        cellTextAlign: 'right'
      },
      {
        dataField: 'per',
        caption: this.translocoService.translate('luckinsProvider.pricePer')
      }
    ];
  }
}
