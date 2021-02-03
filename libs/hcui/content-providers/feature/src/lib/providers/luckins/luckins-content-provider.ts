import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter } from 'rxjs/operators';
import { scopeNameUK } from '../transloco.scope';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { LuckinsSearchAdapter } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class LuckinsContentProvider {
  providerKey = 'luckins';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(luckinsSearchAdapter: LuckinsSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeNameUK),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('luckinsProvider.providerName'),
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

  getContentItem() {
    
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
        caption: this.translocoService.translate('luckinsProvider.finish')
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
