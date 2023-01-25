import { Inject, Injectable } from '@angular/core';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ProviderScope, TranslocoService, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { take } from 'rxjs/operators';
import { ContentProviderItemLibraryFeatureStateService } from '../application-services/state.service';
import { featureScopeName } from '../transloco.scope';

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchConfig implements ContentSearchProviderConfig {
  constructor(
    private itemLibrarySearchAdapter: ItemLibrarySearchAdapter,
    private translocoService: TranslocoService,
    private stateService: ContentProviderItemLibraryFeatureStateService,
    @Inject(TRANSLOCO_SCOPE) scopes: ProviderScope[]
  ) {
    const featureScope = scopes.find((x) => x.scope === featureScopeName);

    this.translocoService
      .selectTranslate('providerName', {}, featureScope)
      .pipe(take(1))
      .subscribe((translation) => (this.providerName = translation));

    combineLatest([this.stateService.featureFlagData$, this.stateService.currentIndustry$])
      .pipe(take(1))
      .subscribe(([featureFlags, industry]) => {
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

        this.components.resultsComponent.componentConfig.columnDefinitions.forEach((column) => {
          this.translocoService
            .selectTranslate(column.dataField, {}, featureScope)
            .pipe(take(1))
            .subscribe((translation) => (column.caption = translation));
        });
      });
  }

  providerName = '';
  providerKey = Catalog.ItemLibrary;
  searchAdapter = this.itemLibrarySearchAdapter;
  components = <any>{};

  private getGridColumns(isUKLicence: boolean, isCHLicence: boolean, selectedEstimateIndustry: string) {
    const allColumns = <any>[
      {
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${featureScopeName}.catalogNumber`),
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate(`${featureScopeName}.itemDescription`),
      },
      {
        dataField: 'sizeString',
        caption: this.translocoService.translate(`${featureScopeName}.size`),
      },
      {
        dataField: 'material',
        caption: this.translocoService.translate(`${featureScopeName}.material`),
        allowFiltering: true,
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate(`${featureScopeName}.itemType`),
        allowFiltering: true,
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${featureScopeName}.manufacturer`),
        allowFiltering: true,
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate(`${featureScopeName}.price`),
        precision: 2,
        cellTextAlign: 'right',
      },
      {
        dataField: 'labor',
        caption: this.translocoService.translate(`${featureScopeName}.labor`),
        cellTextAlign: 'right',
        precision: 3,
      },
      {
        dataField: 'priceQuantity',
        caption: this.translocoService.translate(`${featureScopeName}.priceUnit`),
        cellTextAlign: 'left',
      },
      {
        dataField: 'laborQuantity',
        cellTextAlign: 'left',
        caption: this.translocoService.translate(`${featureScopeName}.laborUnit`),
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
