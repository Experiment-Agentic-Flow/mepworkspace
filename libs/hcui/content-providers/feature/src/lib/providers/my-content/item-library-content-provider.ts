import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import {
  Catalog,
  ContentItem,
  ContentProvider,
  DiscriminatorIndustry,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { filter, map, take } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import {
  ItemLibrarySearchAdapter,
  ItemLibrarySearchService,
} from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { StateService } from '../../application-services/state.service';
import { scopeName } from '../../transloco.scope';
import { HcuiContentProvidersFeatureModule } from '../../hcui-content-providers-feature.module';

@Injectable({ providedIn: HcuiContentProvidersFeatureModule })
export class ItemLibraryContentProvider implements ContentProvider {
  providerKey = 'item-library';
  contentSearchConfig: ContentSearchProviderConfig;

  constructor(
    searchAdapter: ItemLibrarySearchAdapter,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private itemLibrarySearchService: ItemLibrarySearchService
  ) {
    const translationsLoaded$ = this.translocoService.events$.pipe(
      filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === scopeName),
      take(1)
    );

    combineLatest([
      this.stateService.isLicenseLoaded$,
      this.stateService.featureFlagData$,
      this.stateService.selectedEstimate$,
      translationsLoaded$,
    ]).subscribe(([licenseLoaded, featureFlags, selectedEstimate, _]) => {
      this.contentSearchConfig = {
        providerName: this.translocoService.translate(`${scopeName}.itemLibrary.providerName`),
        providerKey: this.providerKey,
        searchAdapter: searchAdapter,
        components: {
          resultsComponent: {
            componentConfig: {
              columnDefinitions: this.getGridColumns(
                featureFlags.TruEst_UKLicense,
                featureFlags.TruEst_SwissLicense,
                selectedEstimate?.industry,
                featureFlags.TruEst_DEV_PriceLabourUnit
              ),
            },
          },
        },
      };
    });
  }

  getContentDetails(itemId: string) {
    return this.itemLibrarySearchService.getItemDetails(itemId).pipe(
      map((itemLibraryItem) => {
        const item: ContentItem = {
          itemDescription: itemLibraryItem.description,
          size: itemLibraryItem.sizeString,
          measureType: itemLibraryItem.quantityIs?.toString() === '0' ? ItemMeasureType.Count : ItemMeasureType.Length,
          priceQuantity: parseInt(itemLibraryItem.pricePer, 10) || 1,
          laborQuantity: parseInt(itemLibraryItem.laborPer, 10) || 1,
          priceLaborUnit: parseInt(itemLibraryItem.pricePer, 10) || 1,
          priceLaborUnitMeasure: '',
          itemId: itemLibraryItem.id,
          manufacturerName: itemLibraryItem.manufacturer,
          catalogNumber: itemLibraryItem.catalogNumber,
          laborHours: itemLibraryItem.labor || 0,
          unitPrice: itemLibraryItem.price || 0,
          itemType: itemLibraryItem.itemType,
          materialName: itemLibraryItem.material,
          catalog: Catalog.ItemLibrary,
        };
        return item;
      })
    );
  }

  private getGridColumns(isUKLicence, isCHLicence, selectedEstimateIndustry, isPriceLaborUnitEnabled) {
    const allColumns = <any>[
      {
        dataField: 'catalogNumber',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.catalogNumber`),
      },
      {
        dataField: 'description',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.itemDescription`),
      },
      {
        dataField: 'sizeString',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.size`),
      },
      {
        dataField: 'material',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.material`),
        allowFiltering: true,
      },
      {
        dataField: 'itemType',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.itemType`),
        allowFiltering: true,
      },
      {
        dataField: 'manufacturer',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.manufacturer`),
        allowFiltering: true,
      },
      {
        dataField: 'price',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.price`),
        precision: 2,
        cellTextAlign: 'right',
      },
      {
        dataField: 'labor',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.labor`),
        cellTextAlign: 'right',
        precision: 3,
      },
      {
        dataField: 'pricePer',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.priceLaborUnit`),
        visible: !isPriceLaborUnitEnabled,
      },
      {
        dataField: 'priceQuantity',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.priceUnit`),
        cellTextAlign: 'left',
        visible: isPriceLaborUnitEnabled,
      },
      {
        dataField: 'laborQuantity',
        cellTextAlign: 'left',
        caption: this.translocoService.translate(`${scopeName}.itemLibrary.laborUnit`),
        visible: isPriceLaborUnitEnabled,
      },
    ];

    if (isCHLicence) {
      return allColumns.filter((col) => !['material', 'itemType', 'sizeString'].includes(col.dataField));
    } else if (isUKLicence) {
      return allColumns.filter((col) => !['material', 'itemType'].includes(col.dataField));
    } else if (selectedEstimateIndustry === DiscriminatorIndustry.Electrical) {
      return allColumns.filter((col) => col.dataField !== 'material');
    }

    return allColumns;
  }
}
