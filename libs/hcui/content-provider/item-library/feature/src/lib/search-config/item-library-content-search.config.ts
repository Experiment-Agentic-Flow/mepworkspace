import { Injectable } from '@angular/core';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { ContentProviderItemLibraryFeatureStateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfig implements ContentSearchProviderConfig {
  providerName = '';
  providerKey = Catalog.ItemLibrary;
  searchAdapter = <any>{};
  components = <any>{};

  constructor(
    itemLibrarySearchAdapter: ItemLibrarySearchAdapter,
    private translocoService: TranslocoService,
    private stateService: ContentProviderItemLibraryFeatureStateService
  ) {
    const translationsLoaded$ = this.translocoService.events$.pipe(
      filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
      take(1)
    );

    combineLatest([this.stateService.featureFlagData$, this.stateService.currentIndustry$, translationsLoaded$])
      .pipe(take(1))
      .subscribe(([featureFlags, industry, _]) => {
        this.providerName = this.translocoService.translate(`${featureScopeName}.itemLibrary.providerName`);
        this.providerKey = this.providerKey;
        this.searchAdapter = itemLibrarySearchAdapter;
        this.components = {
          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns(
                featureFlags.TruEst_UKLicense,
                featureFlags.TruEst_SwissLicense,
                industry
              ),
            },
          },
        };
      });
  }

  private getGridColumns(isUKLicence: boolean, isCHLicence: boolean, selectedEstimateIndustry: string) {
    console.log('item-library-content-search.config'); //!MW!
    const allColumns = <any>[
      //!MW! - Uncomment once I'm sure it's using this config...
      // {
      //   dataField: 'catalogNumber',
      //   caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.catalogNumber`),
      // },
      {
        dataField: 'description',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.itemDescription`),
      },
      {
        dataField: 'sizeString',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.size`),
      },
      {
        dataField: 'material',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.material`),
        allowFiltering: true,
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.itemType`),
        allowFiltering: true,
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.manufacturer`),
        allowFiltering: true,
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.price`),
        precision: 2,
        cellTextAlign: 'right',
      },
      {
        dataField: 'labor',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.labor`),
        cellTextAlign: 'right',
        precision: 3,
      },
      {
        dataField: 'priceQuantity',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.priceUnit`),
        cellTextAlign: 'left',
      },
      {
        dataField: 'laborQuantity',
        cellTextAlign: 'left',
        caption: this.translocoService.translate(`${featureScopeName}.itemLibrary.laborUnit`),
      },
    ];

    if (isCHLicence) {
      return allColumns.filter((col: any) => !['material', 'itemType', 'sizeString'].includes(col.dataField));
    } else if (isUKLicence) {
      return allColumns.filter((col: any) => !['material', 'itemType'].includes(col.dataField));
    } else if (selectedEstimateIndustry === DiscriminatorIndustry.Electrical) {
      return allColumns.filter((col: any) => col.dataField !== 'material');
    }

    return allColumns;
  }
}
