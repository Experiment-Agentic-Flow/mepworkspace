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
                //Still to implement
                beginYourSearchTextTitle: "",
                beginYourSearchTextMessage: ""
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

  //This work is part of https://jira.trimble.tools/browse/HON-25050 and has only been added to stop runtime errors.
  //Please remove this message when complete
  private getGridColumns(): Array<MEPColumnOptions> {
    const allColumns = [
      createColumnOptions({
        dataField: 'description',
        caption: 'Description',
      }),
    ];

    return allColumns;
  }
}