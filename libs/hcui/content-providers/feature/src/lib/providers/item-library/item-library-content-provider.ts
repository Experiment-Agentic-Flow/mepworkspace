import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchProvider } from '../adapters/item-library-search-provider.adapter';
import { filter, take } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/persist';
import { combineLatest } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';

@Injectable({ providedIn: 'root' })
export class ItemLibraryContentProvider {
  providerKey: string = 'item-library';
  contentSearchConfig: ContentSearchProviderConfig;
  isUKLicence = false;
  isCHLicence = false;
  selectedEstimateIndustry: DiscriminatorIndustry = undefined;

  private translationLoaded = false;

  constructor(
    searchAdapter: ItemLibrarySearchProvider,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private licenseFacade: LicenseFacade
  ) {

    this.contentSearchConfig = {
      providerName: this.translocoService.translate('luckinsProvider.providerName'),
      providerKey: this.providerKey,
      searchAdapter: searchAdapter,
      components: {
        resultsComponent: {
          componentConfig: {
            columnDefinitions: this.getGridColumns(),
          }
        },
      },
    };

    // Add this combineLatest with loaded$ in order to make sure we actually have the flags
    combineLatest([this.licenseFacade.loaded$, this.licenseFacade.featureFlagData$, this.stateService.selectedEstimates$])
      .subscribe(([loaded, featureFlags, selectedEstimate]) => {
        this.isUKLicence = featureFlags.TruEst_UKLicense;
        this.isCHLicence = featureFlags.TruEst_SwissLicense;
        this.selectedEstimateIndustry = selectedEstimate?.industry;
        if (this.translationLoaded) {
          this.contentSearchConfig.components.resultsComponent = {
            componentConfig: {
              columnDefinitions: this.getGridColumns()
            }
          }
        }
      });

    this.translocoService.events$
      .pipe(
        filter(event => event.type === 'translationLoadSuccess' && event.payload.scope == null),
        take(1)
      )
      .subscribe(() => {
        this.translationLoaded = true;
        this.contentSearchConfig = {
          providerName: this.translocoService.translate('itemLibraryProvider.providerName'),
          providerKey: this.providerKey,
          searchAdapter: searchAdapter,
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

  private getGridColumns() {
    let allColumns = <any>[
      {
        dataField: 'catalogNumber',
        caption: this.translocoService.translate('itemLibraryProvider.catalogueNumber')
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate('itemLibraryProvider.itemDescription')
      },
      {
        dataField: 'material',
        caption: this.translocoService.translate('itemLibraryProvider.material'),
        allowFiltering: true
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate('itemLibraryProvider.itemType'),
        allowFiltering: true
      },
      {
        dataField: 'sizeString',
        caption: this.translocoService.translate('itemLibraryProvider.size')
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate('itemLibraryProvider.manufacturer'),
        allowFiltering: true
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate('itemLibraryProvider.price'),
        precision: 2,
        cellTextAlign: 'right'
      },
      {
        dataField: 'labor',
        caption: this.translocoService.translate('itemLibraryProvider.labor'),
        cellTextAlign: 'right',
        precision: 3,
      },
      {
        dataField: 'pricePer',
        caption: this.translocoService.translate('itemLibraryProvider.priceLaborUnit')
      },
    ];

    if (this.isCHLicence) {
      return allColumns.filter(col => !['material', 'itemType', 'sizeString'].includes(col.dataField));
    } else if (this.isUKLicence) {
      return allColumns.filter(col => !['material', 'itemType'].includes(col.dataField));
    } else if (this.selectedEstimateIndustry === DiscriminatorIndustry.Electrical) {
      return allColumns.filter(col => col.dataField !== 'material');
    }

    return allColumns;
  }
}
