import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Catalog, ContentItem, ContentProvider, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { filter, map, take, tap, withLatestFrom } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import {
  FavoritesSearchAdapter,
  FavoritesSearchService,
} from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { StateService } from '../../application-services/state.service';
import { scopeName } from '../../transloco.scope';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class FavoritesContentProvider implements ContentProvider {
  providerKey = 'favorites';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    searchAdapter: FavoritesSearchAdapter,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    const translationsLoaded$ = this.translocoService.events$.pipe(
      filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName ),
      take(1)
    );

    combineLatest([translationsLoaded$, this.stateService.featureFlagData$, this.stateService.selectedEstimate$])
    .subscribe(([_, featureFlags, selectedEstimate]) => {
      this.contentSearchConfig = {
        providerName: this.translocoService.translate(`${scopeName}.favorites.providerName`),
        providerKey: this.providerKey,
        searchAdapter: searchAdapter,
        components: {
          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns(
                featureFlags.TruEst_UKLicense,
                featureFlags.TruEst_SwissLicense,
                selectedEstimate?.industry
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
    switch (cellText) {
      case Catalog.Assemblies:
        return this.translocoService.translate('source.Assemblies');
      case Catalog.ItemLibrary:
        return this.translocoService.translate('source.ItemLibrary');
      default:
        return cellText;
    }
  }

  private getGridColumns(isUKLicence, isCHLicense, selectedEstimateIndustry) {
    const allColumns = <any>[
      {
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${scopeName}.favorites.catalogNumber`),
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate(`${scopeName}.favorites.description`),
      },
      {
        dataField: 'size',
        caption: this.translocoService.translate(`${scopeName}.favorites.size`),
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate(`${scopeName}.favorites.itemType`),
        allowFiltering: true,
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${scopeName}.favorites.manufacturer`),
        allowFiltering: true,
      },
      {
        dataField: 'source',
        caption: this.translocoService.translate(`${scopeName}.favorites.source`),
        allowFiltering: true,
        translateCellText: this.getTranslatedFavoriteSource
      },
    ];

    if (isCHLicense) {
      return allColumns.filter((col) => !['itemType', 'size'].includes(col.dataField));
    } 
    else if (isUKLicence) {
      return allColumns.filter((col) => !['itemType'].includes(col.dataField));
    } 

    return allColumns;
  }
}
