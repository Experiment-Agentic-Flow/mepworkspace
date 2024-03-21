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
  providerKey = 'recommendedItems';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(searchAdapter: RecommendedItemsSearchAdapter, private translocoService: TranslocoService) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
        take(1)
      )
      .subscribe(() => {
        this.contentSearchConfig = {
          providerName: this.translocoService.translate(`${featureScopeName}.recommendedItems.providerName`),
          providerKey: this.providerKey,
          searchAdapter: searchAdapter,
          components: {
            resultsComponent: {
              componentConfig: {
                gridOptions: createGridOptions({
                  columns: this.getGridColumns(),
                }),
                beginYourSearchImagePath: 'assets/images/no-recommended-items.svg',
                beginYourSearchTextTitle: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.beginYourSearchTextTitle`
                ),
                beginYourSearchTextMessage: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.beginYourSearchTextMessage`
                ),
                enableNothingToSearchForImage: true,
                nothingToSearchForImagePath: 'assets/images/no-recommended-items.svg',
                nothingToSearchForTextTitle: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.nothingToSearchForTextTitle`
                ),
                nothingToSearchForTextMessage: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.nothingToSearchForTextMessage`
                ),
                enableSelectedItemHasNoResultsImage: true,
                selectedItemHasNoResultsImagePath: 'assets/images/no-recommended-items.svg',
                selectedItemHasNoResultsTextTitle: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.selectedItemHasNoResultsTextTitle`
                ),
                selectedItemHasNoResultsTextMessage: this.translocoService.translate(
                  `${featureScopeName}.recommendedItems.selectedItemHasNoResultsTextMessage`
                ),                
              },
            },
            filterComponent: {
              componentConfig: {
                heading: this.translocoService.translate(`${featureScopeName}.recommendedItems.unlinkedAnnotations`),
              },
            },
          },
        };
      });
  }

  getContentDetails(itemId: string) {
    return null;
  }

  getTranslatedItemsSource = (cellText: string) => {
    if (cellText in Catalog) {
      return this.translocoService.translate(`source.${cellText}`);
    }
    return cellText;
  };

  private getGridColumns(): Array<MEPColumnOptions> {
    const allColumns = [
      createColumnOptions({
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.catalogNumber`),
      }),
      createColumnOptions({
        dataField: 'itemDescription',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.description`),
      }),
      createColumnOptions({
        dataField: 'sizeString',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.size`),
      }),
      createColumnOptions({
        dataField: 'itemType',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.itemType`),
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.manufacturer`),
        allowFiltering: true,
      }),
      createColumnOptions({
        dataField: 'catalog',
        caption: this.translocoService.translate(`${featureScopeName}.recommendedItems.source`),
        allowFiltering: true,
        calculateDisplayValue: (rowData) => {
          return this.getTranslatedItemsSource(rowData.catalog);
        },
      }),
    ];

    return allColumns;
  }
}