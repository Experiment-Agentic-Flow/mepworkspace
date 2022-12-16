import { Inject, Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { scopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  DiscoverySearchRectangularAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryHvacRectangularProvider implements ContentProvider {
  providerKey = 'discovery-hvac-rectangular';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private discoverySearchAdapter: DiscoverySearchRectangularAdapter,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private translocoScopes: ProviderScope[]
  ) {
    const scope = this.translocoScopes.find((scope) => scope.scope === scopeName);
    const translationKeys = ['providerName', 'rectangular', 'description'];
    combineLatest(translationKeys.map((key) => this.translocoService.selectTranslate(`topaz.${key}`, {}, scope)))
      .pipe(
        take(1),
        map((translatedValues) => {
          const translation: any = {};
          translationKeys.forEach((key, index) => (translation[key] = translatedValues[index]));

          return translation;
        })
      )
      .subscribe((translation) => {
        this.discoverySearchAdapter.contentFilters = [{
          property: 'ContinentCode',
          values: ['NA'],
        },
        {
          property: 'TradeDisciplines',
          values: ['electrical'],
        }];
        this.contentSearchConfig = {
          providerName: translation.rectangular,
          providerKey: this.providerKey,
          searchAdapter: this.discoverySearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                columnDefinitions: this.getGridColumns(translation),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, false);
        const item: ContentItem = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType === 'Length' ? ItemMeasureType.Length : ItemMeasureType.Count,
          laborHours: discoveryItem.laborHours,
          unitPrice: discoveryItem.unitPrice,
          itemId: itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          priceLaborUnit: discoveryItem.priceLaborUnit,
          priceLaborUnitMeasure: '',
          catalog: Catalog.Topaz,
        };
        return item;
      })
    );
  }

  private getGridColumns(translation: any): GridColumn[] {
    return [
      {
        dataField: 'itemDescription',
        caption: translation.description,
      },
    ];
  }
}
