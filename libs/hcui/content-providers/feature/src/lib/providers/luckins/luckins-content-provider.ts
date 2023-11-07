import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { take, filter, map } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { LuckinsSearchAdapter, LuckinsSearchService } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { combineLatest } from 'rxjs';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class LuckinsContentProvider implements ContentProvider {
  providerKey = Catalog.Luckins;
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    luckinsSearchAdapter: LuckinsSearchAdapter,
    private translocoService: TranslocoService,
    private luckinsSearchService: LuckinsSearchService
  ) {
    this.translocoService.events$;
    combineLatest([
      this.translocoService.events$.pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName)
      ),
    ])
      .pipe(take(1))
      .subscribe(([_]) => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${featureScopeName}.luckins.providerName`),
          providerKey: this.providerKey,
          searchAdapter: luckinsSearchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({ columns: this.getGridColumns() }),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return this.luckinsSearchService.getItemDetails(itemId).pipe(
      map((luckinsFitting) => {
        const item: ContentItem = {
          itemId: luckinsFitting.tsiItemCode,
          itemDescription: luckinsFitting.basicDetails.shortDescription,
          size: luckinsFitting.sizesString[0],
          measureType: luckinsFitting.sizes[0]?.priceUnit === 'M' ? ItemMeasureType.Length : ItemMeasureType.Count,
          priceQuantity: luckinsFitting.sizes[0]?.priceQuantity || 1,
          laborQuantity: luckinsFitting.sizes[0]?.priceQuantity || 1, // Luckins does not provide a separate laborQuantity
          priceLaborUnitMeasure: luckinsFitting.sizes[0]?.priceUnit,
          manufacturerName: luckinsFitting.manufacturerName,
          catalogNumber: luckinsFitting.basicDetails.catalogueNumber,
          materialName: luckinsFitting.materialName,
          itemType: luckinsFitting.basicDetails.product,
          laborHours: luckinsFitting.sizes[0]?.stdLaborHours || 0,
          unitPrice: luckinsFitting.sizes[0]?.harrisonPriceData || 0,
          catalog: Catalog.Luckins,
        };
        return item;
      })
    );
  }

  private getGridColumns(): Array<MEPColumnOptions> {
    return [
      createColumnOptions({
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.catalogNumber`),
      }),
      createColumnOptions({
        dataField: 'description',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.description`),
      }),
      createColumnOptions({
        dataField: 'size',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.size`),
      }),
      createColumnOptions({
        dataField: 'finish',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.material`),
      }),
      createColumnOptions({
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.manufacturer`),
      }),
      createColumnOptions({
        dataField: 'price',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.price`),
        alignment: 'right',
      }),
      createColumnOptions({
        dataField: 'per',
        caption: this.translocoService.translate(`${featureScopeName}.luckins.priceUnit`),
      }),
    ];
  }
}
