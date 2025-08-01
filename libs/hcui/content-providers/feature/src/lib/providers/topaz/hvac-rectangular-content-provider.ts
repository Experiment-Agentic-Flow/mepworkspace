import { Inject, Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { GridColumn } from '@hcworkspace/shared/content/unified-search/ui';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import {
  DiscoverySearchRectangularAdapter,
  DiscoverySearchService,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class DiscoveryHvacRectangularProvider implements ContentProvider {
  providerKey = 'discovery-hvac-rectangular';
  contentSearchConfig: ContentSearchProviderConfig;
  private laborUnits: LaborUnits;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private discoverySearchAdapter: DiscoverySearchRectangularAdapter,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private translocoScopes: ProviderScope[],
  ) {
    this.estimatesApi.laborUnits$.subscribe((laborUnits) => (this.laborUnits = laborUnits));

    const scope = this.translocoScopes.find((scope) => scope.scope === featureScopeName);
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
        this.contentSearchConfig = {
          providerName: translation.rectangular,
          providerKey: this.providerKey,
          searchAdapter: this.discoverySearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns: this.getGridColumns(translation) }),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.discoverySearchService.getItemDetails(itemId).pipe(
      map((response) => {
        const discoveryItem = discoveryItemMapper.mapToDiscoveryItem(response, this.laborUnits);
        const item: ContentItem = {
          itemDescription: discoveryItem.itemDescription,
          size: discoveryItem.size,
          measureType: discoveryItem.measureType.toLowerCase() as ItemMeasureType,
          laborHours: discoveryItem.laborHours,
          unitPrice: discoveryItem.unitPrice,
          itemId: itemId,
          manufacturerName: discoveryItem.manufacturerName,
          catalogNumber: discoveryItem.catalogNumber,
          itemType: discoveryItem.itemType,
          priceQuantity: discoveryItem.priceQuantity,
          laborQuantity: discoveryItem.laborQuantity,
          catalog: Catalog.Topaz,
        };
        return item;
      })
    );
  }

  private getGridColumns(translation: any): MEPColumnOptions[] {
    return [
      createColumnOptions({
        dataField: 'itemDescription',
        caption: translation.description,
      }),
    ];
  }
}
