import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';
import { scopeNameSwiss } from '../transloco.scope';
import { LuckinsIghSearchAdapter } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class LuckinsIghContentProvider {
  providerKey: string = 'luckins-igh'
  contentSearchConfig: ContentSearchProviderConfig;
  
  constructor(luckinsSearchAdapter: LuckinsIghSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeNameSwiss),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('luckinsIghProvider.providerName'),
          providerKey: this.providerKey,
          searchAdapter: luckinsSearchAdapter,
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
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('luckinsIghProvider.catalogueNumber')
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('luckinsIghProvider.description')
      },
      {
        dataField: 'finish',
        caption: this.translocoService.translate('luckinsIghProvider.finish')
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
