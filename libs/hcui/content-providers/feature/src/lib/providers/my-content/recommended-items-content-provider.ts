import { Injectable } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { RecommendedItemsSearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MEPColumnOptions, createColumnOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';
import { featureScopeName } from '../../transloco.scope';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class RecommendedItemsContentProvider implements ContentProvider {
  providerKey = 'recommendedTakeoff';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(searchAdapter: RecommendedItemsSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${featureScopeName}.recommendedTakeoff.providerName`),
          providerKey: this.providerKey,
          searchAdapter: searchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({
                  columns: this.getGridColumns(),
                }),
                beginYourSearchTextTitle: this.translocoService.translate(
                  `${featureScopeName}.favorites.beginYourSearchTextTitle`
                ),
                beginYourSearchTextMessage: this.translocoService.translate(
                  `${featureScopeName}.favorites.beginYourSearchTextMessage`
                ),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return null;
  }

  getTranslatedFavoriteSource = (cellText: string) => {
    if (cellText in Catalog) {
      return this.translocoService.translate(`source.${cellText}`);
    }
    return cellText;
  };

  private getGridColumns(): Array<MEPColumnOptions> {
    const allColumns = [
      createColumnOptions({
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.catalogNumber`),
      }),
      createColumnOptions({
        dataField: 'description',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.description`),
      }),
      createColumnOptions({
        dataField: 'size',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.size`),
      }),
      createColumnOptions({
        dataField: 'itemType',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.itemType`),
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.manufacturer`),
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'source',
        caption: this.translocoService.translate(`${featureScopeName}.favorites.source`),
        allowFiltering: true,
        calculateDisplayValue: (rowData) => {
          return this.getTranslatedFavoriteSource(rowData.source);
        },
      }),
    ];

    return allColumns;
  }
}