import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { GridColumn } from '@hcworkspace/shared/content-search/ui';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, take } from 'rxjs/operators';
import { scopeName } from '../../transloco.scope';
import { LuckinsIghSearchAdapter, LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { ContentProvider } from '../../models/content-provider';
import { ContentItem } from '../../models/content-item.model';
import { MeasureType } from '../../models/measure-type.enum';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class LuckinsIghContentProvider implements ContentProvider {
  providerKey = 'luckins-igh'
  contentSearchConfig: ContentSearchProviderConfig;
  
  constructor(luckinsSearchAdapter: LuckinsIghSearchAdapter, private translocoService: TranslocoService, private luckinsSearchService: LuckinsSearchService) {
    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${scopeName}.luckinsIgh.providerName`),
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
  
  getContentDetails(itemId: string) {
    return this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item: ContentItem = {
            itemId: luckinsFitting.tsiItemCode,
            itemDescription: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            measureType: luckinsFitting.sizes[0]?.priceUnit == "M" ? MeasureType.Length : MeasureType.Count,
            priceLaborUnit: luckinsFitting.sizes[0]?.priceQuantity?.toString(),
            manufacturerName: luckinsFitting.manufacturerName,
            catalogNumber: luckinsFitting.basicDetails.catalogueNumber,
            materialName: luckinsFitting.materialName,
            // price and labor are not fetched currently, the existing flow was for extra request. We may want to combine that here.
            laborHours: 0,
            unitPrice: 0,
            catalog: Catalog.LuckinsIGH
          };
          
          return item;
        })
      );
  }

  private getGridColumns(): GridColumn[] {
    return [
      {
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.catalogNumber`)
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.description`)
      },
      {
        dataField: 'finish',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.material`)
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.manufacturer`)
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.price`),
        cellTextAlign: 'right'
      },
      {
        dataField: 'per',
        caption: this.translocoService.translate(`${scopeName}.luckinsIgh.pricePer`)
      }
    ];
  }
}
